package com.sece.shoppingai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sece.shoppingai.dto.ProductDtos.RagChunk;
import com.sece.shoppingai.entity.Product;
import jakarta.annotation.PostConstruct;
import java.io.InputStream;
import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

@Service
public class MlChatbotService {
  private static final Logger logger = LoggerFactory.getLogger(MlChatbotService.class);
  private static final Pattern TOKEN_PATTERN = Pattern.compile("\\b[a-zA-Z0-9]+\\b");
  private static final Pattern BETWEEN_PATTERN = Pattern.compile(
      "between\\s*(?:₹|rs\\.?|inr)?\\s*([\\d,]+)\\s*(?:and|to|-)\\s*(?:₹|rs\\.?|inr)?\\s*([\\d,]+)");
  private static final Pattern UNDER_PATTERN = Pattern.compile(
      "(?:under|below|less than|within|max|budget)\\s*(?:of|than)?\\s*(?:₹|rs\\.?|inr)?\\s*([\\d,]+)");
  private static final Pattern ABOVE_PATTERN = Pattern.compile(
      "(?:above|over|more than|min|at least)\\s*(?:₹|rs\\.?|inr)?\\s*([\\d,]+)");

  private final ObjectMapper objectMapper;
  private final String mlServiceUrl;
  private final HttpClient httpClient;

  private String modelType = "scikit-learn-tfidf-logreg";
  private Map<String, Integer> vocabulary = Map.of();
  private double[] idf = new double[0];
  private List<String> classes = List.of();
  private double[][] coef = new double[0][0];
  private double[] intercept = new double[0];
  private Map<String, List<String>> staticResponses = Map.of();

  public MlChatbotService(
      ObjectMapper objectMapper,
      @Value("${ml.chatbot.url:http://localhost:5001}") String mlServiceUrl) {
    this.objectMapper = objectMapper;
    this.mlServiceUrl = mlServiceUrl == null ? "" : mlServiceUrl.trim();
    this.httpClient = HttpClient.newBuilder()
        .connectTimeout(Duration.ofMillis(700))
        .build();
  }

  @PostConstruct
  public void loadModel() {
    try (InputStream stream = new ClassPathResource("ml/chatbot_model.json").getInputStream()) {
      JsonNode root = objectMapper.readTree(stream);
      this.modelType = root.path("modelType").asText("scikit-learn-tfidf-logreg");

      Map<String, Integer> vocabMap = new HashMap<>();
      root.path("vocabulary").fields().forEachRemaining(entry -> vocabMap.put(entry.getKey(), entry.getValue().asInt()));
      this.vocabulary = vocabMap;

      JsonNode idfNode = root.path("idf");
      this.idf = new double[idfNode.size()];
      for (int i = 0; i < idfNode.size(); i++) {
        this.idf[i] = idfNode.get(i).asDouble();
      }

      List<String> classList = new ArrayList<>();
      for (JsonNode item : root.path("classes")) {
        classList.add(item.asText());
      }
      this.classes = classList;

      JsonNode coefNode = root.path("coef");
      this.coef = new double[coefNode.size()][];
      for (int c = 0; c < coefNode.size(); c++) {
        JsonNode row = coefNode.get(c);
        this.coef[c] = new double[row.size()];
        for (int j = 0; j < row.size(); j++) {
          this.coef[c][j] = row.get(j).asDouble();
        }
      }

      JsonNode interceptNode = root.path("intercept");
      this.intercept = new double[interceptNode.size()];
      for (int c = 0; c < interceptNode.size(); c++) {
        this.intercept[c] = interceptNode.get(c).asDouble();
      }

      Map<String, List<String>> responsesMap = new HashMap<>();
      root.path("staticResponses").fields().forEachRemaining(entry -> {
        List<String> list = new ArrayList<>();
        entry.getValue().forEach(node -> list.add(node.asText()));
        responsesMap.put(entry.getKey(), list);
      });
      this.staticResponses = responsesMap;
      logger.info("Loaded ML chatbot model '{}' with {} intents and {} vocab features.",
          modelType, classes.size(), vocabulary.size());
    } catch (Exception exception) {
      logger.error("Failed to load ml/chatbot_model.json", exception);
    }
  }

  public MlReply reply(String query, List<Product> catalog) {
    MlReply remoteReply = tryPythonMlService(query, catalog);
    if (remoteReply != null) {
      return remoteReply;
    }
    return inferLocally(query, catalog);
  }

  private MlReply tryPythonMlService(String query, List<Product> catalog) {
    if (mlServiceUrl.isBlank()) return null;
    try {
      List<Map<String, Object>> productPayloads = catalog.stream()
          .map(p -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", p.getId());
            item.put("name", p.getName());
            item.put("price", p.getPrice());
            item.put("description", p.getDescription() == null ? "" : p.getDescription());
            return item;
          })
          .toList();

      Map<String, Object> body = Map.of("message", query, "products", productPayloads);
      String json = objectMapper.writeValueAsString(body);
      HttpRequest request = HttpRequest.newBuilder()
          .uri(URI.create(mlServiceUrl.replaceAll("/+$", "") + "/chat"))
          .timeout(Duration.ofMillis(1200))
          .header("Content-Type", "application/json")
          .POST(HttpRequest.BodyPublishers.ofString(json))
          .build();

      HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
      if (response.statusCode() >= 200 && response.statusCode() < 300) {
        JsonNode root = objectMapper.readTree(response.body());
        List<RagChunk> sources = new ArrayList<>();
        for (JsonNode node : root.path("sources")) {
          Long productId = node.path("productId").isMissingNode() || node.path("productId").isNull()
              ? null
              : node.path("productId").asLong();
          sources.add(new RagChunk(
              productId,
              node.path("name").asText(),
              node.path("price").asText(),
              node.path("text").asText(),
              node.path("score").asDouble(),
              node.path("retrievalMode").asText("ml-tfidf-cosine")));
        }
        return new MlReply(
            root.path("answer").asText(),
            sources,
            root.path("intent").asText("product_search"),
            root.path("confidence").asDouble(0.0),
            root.path("modelType").asText("scikit-learn-tfidf-logreg") + " (python)");
      }
    } catch (Exception ignored) {
      // Python microservice is optional; fall back to the exact exported ML model in Java.
    }
    return null;
  }

  public MlReply inferLocally(String query, List<Product> catalog) {
    IntentPrediction prediction = predictIntent(query);
    String intent = prediction.intent();
    double confidence = prediction.confidence();

    PriceRange priceRange = extractPriceRange(query);
    if ((priceRange.min() != null || priceRange.max() != null)
        && (intent.equals("product_search") || intent.equals("recommendation") || intent.equals("catalog_overview"))) {
      intent = "price_filter";
    }

    if ((intent.equals("greeting") || intent.equals("goodbye") || intent.equals("help"))
        && confidence >= 0.40
        && staticResponses.containsKey(intent)
        && !staticResponses.get(intent).isEmpty()) {
      return new MlReply(
          staticResponses.get(intent).get(0),
          List.of(),
          intent,
          confidence,
          modelType);
    }

    if (catalog == null || catalog.isEmpty()) {
      return new MlReply(
          "The product catalog is currently empty. Ask an admin to add products first.",
          List.of(),
          intent,
          confidence,
          modelType);
    }

    List<ScoredProduct> ranked = rankProductsTfidf(query, catalog);
    String answer;
    List<RagChunk> sources;

    switch (intent) {
      case "catalog_overview" -> {
        String lines = catalog.stream()
            .map(p -> "• " + p.getName() + " — ₹" + formatPrice(p.getPrice()) + ": "
                + (p.getDescription() == null || p.getDescription().isBlank() ? "No description available." : p.getDescription()))
            .reduce((a, b) -> a + "\n" + b)
            .orElse("");
        answer = "Here are all " + catalog.size() + " products in our store:\n" + lines;
        sources = catalog.stream().limit(5).map(p -> toChunk(p, 1.0)).toList();
      }
      case "product_count" -> {
        answer = "We currently have " + catalog.size() + " product" + (catalog.size() == 1 ? "" : "s")
            + " available in our catalog.";
        sources = catalog.stream().limit(3).map(p -> toChunk(p, 1.0)).toList();
      }
      case "cheapest_product" -> {
        List<Product> ordered = catalog.stream()
            .sorted(Comparator.comparing(Product::getPrice))
            .toList();
        Product cheapest = ordered.get(0);
        answer = "The most affordable product is " + cheapest.getName() + " at ₹" + formatPrice(cheapest.getPrice()) + ". "
            + (cheapest.getDescription() == null ? "" : cheapest.getDescription());
        answer = answer.trim();
        List<RagChunk> list = new ArrayList<>();
        for (int i = 0; i < Math.min(3, ordered.size()); i++) {
          list.add(toChunk(ordered.get(i), i == 0 ? 1.0 : 0.5));
        }
        sources = list;
      }
      case "expensive_product" -> {
        List<Product> ordered = catalog.stream()
            .sorted(Comparator.comparing(Product::getPrice).reversed())
            .toList();
        Product highest = ordered.get(0);
        answer = "The highest-priced product is " + highest.getName() + " at ₹" + formatPrice(highest.getPrice()) + ". "
            + (highest.getDescription() == null ? "" : highest.getDescription());
        answer = answer.trim();
        List<RagChunk> list = new ArrayList<>();
        for (int i = 0; i < Math.min(3, ordered.size()); i++) {
          list.add(toChunk(ordered.get(i), i == 0 ? 1.0 : 0.5));
        }
        sources = list;
      }
      case "price_filter" -> {
        List<ScoredProduct> filtered = ranked.stream()
            .filter(sp -> (priceRange.min() == null || sp.product().getPrice().compareTo(priceRange.min()) >= 0)
                && (priceRange.max() == null || sp.product().getPrice().compareTo(priceRange.max()) <= 0))
            .toList();
        if (!filtered.isEmpty()) {
          String lines = filtered.stream()
              .limit(5)
              .map(sp -> "• " + sp.product().getName() + " — ₹" + formatPrice(sp.product().getPrice()) + ": "
                  + (sp.product().getDescription() == null || sp.product().getDescription().isBlank()
                      ? "No description available."
                      : sp.product().getDescription()))
              .reduce((a, b) -> a + "\n" + b)
              .orElse("");
          answer = "Found " + filtered.size() + " matching product" + (filtered.size() == 1 ? "" : "s")
              + " in your price range:\n" + lines;
          sources = filtered.stream().limit(5).map(sp -> toChunk(sp.product(), sp.score())).toList();
        } else {
          answer = "No products matched that price range in our current catalog.";
          sources = List.of();
        }
      }
      case "compare_products" -> {
        if (ranked.size() >= 2) {
          Product p1 = ranked.get(0).product();
          Product p2 = ranked.get(1).product();
          BigDecimal diff = p1.getPrice().subtract(p2.getPrice()).abs();
          answer = "Comparison:\n"
              + "1. " + p1.getName() + " (₹" + formatPrice(p1.getPrice()) + ") — "
              + (p1.getDescription() == null ? "No description." : p1.getDescription()) + "\n"
              + "2. " + p2.getName() + " (₹" + formatPrice(p2.getPrice()) + ") — "
              + (p2.getDescription() == null ? "No description." : p2.getDescription()) + "\n"
              + "Price difference: ₹" + formatPrice(diff) + ".";
          sources = List.of(toChunk(p1, ranked.get(0).score()), toChunk(p2, ranked.get(1).score()));
        } else {
          Product p1 = ranked.get(0).product();
          answer = "Only one product is available to inspect: " + p1.getName() + " (₹" + formatPrice(p1.getPrice()) + ").";
          sources = List.of(toChunk(p1, ranked.get(0).score()));
        }
      }
      default -> {
        List<ScoredProduct> positive = ranked.stream().filter(sp -> sp.score() > 0.05).toList();
        List<ScoredProduct> chosen = positive.isEmpty()
            ? ranked.stream().limit(3).toList()
            : positive.stream().limit(3).toList();
        if (!positive.isEmpty()) {
          String prefix = intent.equals("recommendation")
              ? "Based on my ML match, here are the best options:\n"
              : "Here is what I found in our catalog:\n";
          String lines = chosen.stream()
              .map(sp -> "• " + sp.product().getName() + " — ₹" + formatPrice(sp.product().getPrice()) + ": "
                  + (sp.product().getDescription() == null || sp.product().getDescription().isBlank()
                      ? "No description available."
                      : sp.product().getDescription()))
              .reduce((a, b) -> a + "\n" + b)
              .orElse("");
          answer = prefix + lines;
          sources = chosen.stream().map(sp -> toChunk(sp.product(), sp.score())).toList();
        } else {
          String names = catalog.stream().limit(5).map(Product::getName).reduce((a, b) -> a + ", " + b).orElse("");
          answer = "I could not find a strong match for \"" + query + "\". Currently available products include: " + names + ".";
          sources = ranked.stream().limit(3).map(sp -> toChunk(sp.product(), sp.score())).toList();
        }
      }
    }

    return new MlReply(answer, sources, intent, Math.round(confidence * 10000.0) / 10000.0, modelType);
  }

  public IntentPrediction predictIntent(String query) {
    if (classes.isEmpty() || vocabulary.isEmpty()) {
      return new IntentPrediction("product_search", 0.5);
    }

    List<String> ngrams = extractNgrams(query);
    Map<Integer, Double> tfMap = new HashMap<>();
    for (String gram : ngrams) {
      Integer idx = vocabulary.get(gram);
      if (idx != null) {
        tfMap.merge(idx, 1.0, Double::sum);
      }
    }

    if (tfMap.isEmpty()) {
      return new IntentPrediction("product_search", 0.35);
    }

    double normSq = 0.0;
    Map<Integer, Double> tfidfVec = new HashMap<>();
    for (Map.Entry<Integer, Double> entry : tfMap.entrySet()) {
      int idx = entry.getKey();
      double tf = 1.0 + Math.log(entry.getValue());
      double val = tf * idf[idx];
      tfidfVec.put(idx, val);
      normSq += val * val;
    }

    double norm = Math.sqrt(normSq);
    if (norm > 0) {
      for (Map.Entry<Integer, Double> entry : tfidfVec.entrySet()) {
        entry.setValue(entry.getValue() / norm);
      }
    }

    double[] logits = new double[classes.size()];
    double maxLogit = Double.NEGATIVE_INFINITY;
    for (int c = 0; c < classes.size(); c++) {
      double z = intercept[c];
      for (Map.Entry<Integer, Double> entry : tfidfVec.entrySet()) {
        z += entry.getValue() * coef[c][entry.getKey()];
      }
      logits[c] = z;
      if (z > maxLogit) maxLogit = z;
    }

    double sumExp = 0.0;
    double[] probs = new double[classes.size()];
    for (int c = 0; c < classes.size(); c++) {
      probs[c] = Math.exp(logits[c] - maxLogit);
      sumExp += probs[c];
    }

    int bestIdx = 0;
    double bestProb = 0.0;
    for (int c = 0; c < classes.size(); c++) {
      double p = probs[c] / sumExp;
      if (p > bestProb) {
        bestProb = p;
        bestIdx = c;
      }
    }

    return new IntentPrediction(classes.get(bestIdx), bestProb);
  }

  public List<ScoredProduct> rankProductsTfidf(String query, List<Product> catalog) {
    if (catalog.isEmpty()) return List.of();

    List<List<String>> docs = new ArrayList<>();
    Map<String, Integer> docFreq = new HashMap<>();

    for (Product product : catalog) {
      String text = (product.getName() == null ? "" : product.getName()) + " "
          + (product.getDescription() == null ? "" : product.getDescription()) + " price "
          + formatPrice(product.getPrice());
      List<String> grams = extractNgrams(text);
      docs.add(grams);
      for (String unique : new HashSet<>(grams)) {
        docFreq.merge(unique, 1, Integer::sum);
      }
    }

    int nDocs = catalog.size();
    Map<String, Double> idfMap = new HashMap<>();
    for (Map.Entry<String, Integer> entry : docFreq.entrySet()) {
      double idfVal = Math.log((1.0 + nDocs) / (1.0 + entry.getValue())) + 1.0;
      idfMap.put(entry.getKey(), idfVal);
    }

    List<String> queryGrams = extractNgrams(query);
    Map<String, Double> queryVec = buildNormalizedTfidf(queryGrams, idfMap);
    Set<String> queryTokens = new HashSet<>(tokenize(query));

    List<ScoredProduct> scored = new ArrayList<>();
    for (int i = 0; i < catalog.size(); i++) {
      Product product = catalog.get(i);
      Map<String, Double> docVec = buildNormalizedTfidf(docs.get(i), idfMap);
      double cosine = 0.0;
      for (Map.Entry<String, Double> entry : queryVec.entrySet()) {
        Double docWeight = docVec.get(entry.getKey());
        if (docWeight != null) {
          cosine += entry.getValue() * docWeight;
        }
      }
      Set<String> nameTokens = new HashSet<>(tokenize(product.getName() == null ? "" : product.getName()));
      nameTokens.retainAll(queryTokens);
      if (!nameTokens.isEmpty()) {
        cosine += 0.15;
      }
      double rounded = Math.round(cosine * 10000.0) / 10000.0;
      scored.add(new ScoredProduct(product, rounded));
    }

    scored.sort(Comparator.comparingDouble(ScoredProduct::score).reversed());
    return scored;
  }

  private Map<String, Double> buildNormalizedTfidf(List<String> grams, Map<String, Double> idfMap) {
    Map<String, Double> tf = new HashMap<>();
    for (String gram : grams) {
      if (idfMap.containsKey(gram)) {
        tf.merge(gram, 1.0, Double::sum);
      }
    }
    double normSq = 0.0;
    Map<String, Double> vec = new HashMap<>();
    for (Map.Entry<String, Double> entry : tf.entrySet()) {
      double weight = (1.0 + Math.log(entry.getValue())) * idfMap.get(entry.getKey());
      vec.put(entry.getKey(), weight);
      normSq += weight * weight;
    }
    double norm = Math.sqrt(normSq);
    if (norm > 0) {
      vec.replaceAll((k, v) -> v / norm);
    }
    return vec;
  }

  private List<String> extractNgrams(String text) {
    List<String> tokens = tokenize(text);
    List<String> grams = new ArrayList<>(tokens);
    for (int i = 0; i + 1 < tokens.size(); i++) {
      grams.add(tokens.get(i) + " " + tokens.get(i + 1));
    }
    return grams;
  }

  private List<String> tokenize(String text) {
    List<String> tokens = new ArrayList<>();
    Matcher matcher = TOKEN_PATTERN.matcher(text.toLowerCase(Locale.ROOT));
    while (matcher.find()) {
      tokens.add(matcher.group());
    }
    return tokens;
  }

  public PriceRange extractPriceRange(String query) {
    String lower = query.toLowerCase(Locale.ROOT);
    Matcher between = BETWEEN_PATTERN.matcher(lower);
    if (between.find()) {
      BigDecimal a = new BigDecimal(between.group(1).replace(",", ""));
      BigDecimal b = new BigDecimal(between.group(2).replace(",", ""));
      return a.compareTo(b) <= 0 ? new PriceRange(a, b) : new PriceRange(b, a);
    }
    Matcher under = UNDER_PATTERN.matcher(lower);
    BigDecimal max = under.find() ? new BigDecimal(under.group(1).replace(",", "")) : null;
    Matcher above = ABOVE_PATTERN.matcher(lower);
    BigDecimal min = above.find() ? new BigDecimal(above.group(1).replace(",", "")) : null;
    return new PriceRange(min, max);
  }

  private RagChunk toChunk(Product product, double score) {
    String priceText = formatPrice(product.getPrice());
    String desc = product.getDescription() == null || product.getDescription().isBlank()
        ? "No description available."
        : product.getDescription();
    return new RagChunk(
        product.getId(),
        product.getName(),
        priceText,
        "Product: " + product.getName() + "\nPrice: ₹" + priceText + "\nDescription: " + desc,
        score,
        "ml-tfidf-cosine");
  }

  private String formatPrice(BigDecimal price) {
    if (price == null) return "0";
    BigDecimal stripped = price.stripTrailingZeros();
    return stripped.scale() <= 0 ? stripped.toPlainString() : price.toPlainString();
  }

  public record IntentPrediction(String intent, double confidence) {}

  public record PriceRange(BigDecimal min, BigDecimal max) {}

  public record ScoredProduct(Product product, double score) {}

  public record MlReply(
      String answer,
      List<RagChunk> sources,
      String intent,
      double confidence,
      String modelType) {}
}
