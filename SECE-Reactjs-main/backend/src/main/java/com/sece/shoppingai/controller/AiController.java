package com.sece.shoppingai.controller;

import com.sece.shoppingai.dto.ProductDtos.*;
import com.sece.shoppingai.entity.ChatMessage;
import com.sece.shoppingai.entity.Product;
import com.sece.shoppingai.repository.ChatMessageRepository;
import com.sece.shoppingai.repository.ProductRepository;
import com.sece.shoppingai.service.MlChatbotService;
import com.sece.shoppingai.service.RagService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/ai")
public class AiController {
  private static final Logger logger = LoggerFactory.getLogger(AiController.class);

  private final ProductRepository products;
  private final ChatMessageRepository chatMessages;
  private final ObjectProvider<ChatClient> chatClients;
  private final RagService ragService;
  private final MlChatbotService mlChatbotService;
  private final String apiKey;

  public AiController(
      ProductRepository products,
      ChatMessageRepository chatMessages,
      ObjectProvider<ChatClient> chatClients,
      RagService ragService,
      MlChatbotService mlChatbotService,
      @Value("${spring.ai.openai.api-key}") String apiKey) {
    this.products = products;
    this.chatMessages = chatMessages;
    this.chatClients = chatClients;
    this.ragService = ragService;
    this.mlChatbotService = mlChatbotService;
    this.apiKey = apiKey;
  }

  @PostMapping("/generate-description")
  public DescriptionResponse generateDescription(@Valid @RequestBody GenerateDescriptionRequest request) {
    if ("dummy-key".equals(apiKey)) {
      throw new ResponseStatusException(
          HttpStatus.SERVICE_UNAVAILABLE,
          "AI description generation is not configured. Set OPENAI_API_KEY and restart the backend."
      );
    }
    ChatClient client = chatClients.getIfAvailable();
    if (client == null) {
      throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Spring AI chat model is unavailable.");
    }

    try {
      String result = client.prompt()
          .system("Write one short, compelling, fact-based product description under 500 characters. "
              + "Use only the supplied product details. Do not invent specifications, guarantees, or features. "
              + "Return plain text without quotes or markdown.")
          .user("Product name: " + request.name()
              + (request.price() == null ? "" : "\nPrice: ₹" + request.price()))
          .call()
          .content();
      if (result == null || result.trim().isEmpty()) {
        throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "The AI provider returned an empty description.");
      }
      String description = result.trim();
      if (description.length() > 500) description = description.substring(0, 500).trim();
      return new DescriptionResponse(description);
    } catch (ResponseStatusException exception) {
      throw exception;
    } catch (Exception exception) {
      logger.error("Spring AI description generation failed", exception);
      throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI description generation failed. Please try again.");
    }
  }

  @PostMapping("/search")
  public SmartSearchResponse smartSearch(@Valid @RequestBody SmartSearchRequest request) {
    Filters filters = aiFilters(request.query());
    List<Product> matches = products.findAll().stream()
        .filter(product -> matchesFilters(product, filters))
        .toList();
    String message = "AI found " + matches.size() + " matching product"
        + (matches.size() == 1 ? "" : "s") + ".";
    return new SmartSearchResponse(matches, message);
  }

  @PostMapping("/chat")
  public ChatResponse chat(@Valid @RequestBody ChatRequest request, Authentication authentication) {
    String owner = authentication.getName();
    chatMessages.save(new ChatMessage(owner, "user", request.message()));

    List<Product> catalog = products.findAll();
    MlChatbotService.MlReply mlReply = mlChatbotService.reply(request.message(), catalog);

    chatMessages.save(new ChatMessage(owner, "assistant", mlReply.answer()));
    return new ChatResponse(
        mlReply.answer(),
        mlReply.sources(),
        mlReply.intent(),
        mlReply.confidence(),
        mlReply.modelType()
    );
  }

  @PostMapping("/rag/search")
  public RagSearchResponse ragSearch(@Valid @RequestBody RagSearchRequest request) {
    List<RagChunk> results = ragService.retrieve(request.query(), 5).stream()
        .map(chunk -> new RagChunk(chunk.productId(), chunk.name(), chunk.price(), chunk.text(),
            chunk.score(), chunk.retrievalMode()))
        .toList();
    return new RagSearchResponse(results);
  }

  private String localRagAnswer(List<RagService.RetrievedChunk> retrieved) {
    if (retrieved.isEmpty()) return "I could not find relevant products in the catalog.";
    return retrieved.stream()
        .limit(3)
        .map(chunk -> chunk.name() + ": ₹" + chunk.price() + ". " + chunk.text()
            .replace("Product: " + chunk.name() + "\n", "")
            .replace("Price: ₹" + chunk.price() + "\n", "")
            .replace("Description: ", ""))
        .reduce((left, right) -> left + "\n" + right)
        .orElse("I could not find a matching product.");
  }

  private Filters aiFilters(String query) {
    String lower = query.toLowerCase(Locale.ROOT);
    ChatClient client = chatClients.getIfAvailable();
    if (client != null && !"dummy-key".equals(apiKey)) {
      try {
        String json = client.prompt()
            .system("Convert the request into JSON with keys category, maxPrice, minPrice. "
                + "Use null for absent values. Category is a product keyword. Return only JSON.")
            .user(query)
            .call()
            .content();
        return parseAiFilters(json, lower);
      } catch (Exception ignored) {}
    }
    return parseLocalFilters(lower);
  }

  private Filters parseAiFilters(String json, String lower) {
    try {
      Filters ai = parseLocalFilters(lower);
      Pattern category = Pattern.compile("\"category\"\\s*:\\s*\"([^\"]+)\"");
      Matcher categoryMatcher = category.matcher(json);
      if (categoryMatcher.find()) ai.category = categoryMatcher.group(1).toLowerCase(Locale.ROOT);
      ai.maxPrice = extractJsonPrice(json, "\"maxPrice\"");
      ai.minPrice = extractJsonPrice(json, "\"minPrice\"");
      if (ai.category == null || ai.category.equals("null")) ai.category = parseLocalFilters(lower).category;
      return ai;
    } catch (Exception exception) {
      return parseLocalFilters(lower);
    }
  }

  private BigDecimal extractJsonPrice(String json, String key) {
    Pattern pattern = Pattern.compile(key + "\\s*:\\s*(\\d+(?:\\.\\d+)?)");
    Matcher matcher = pattern.matcher(json);
    return matcher.find() ? new BigDecimal(matcher.group(1)) : null;
  }

  private Filters parseLocalFilters(String lower) {
    Filters filters = new Filters();
    Matcher under = Pattern.compile("(?:under|below|less than)[^\\d]*([\\d,]+)")
        .matcher(lower);
    if (under.find()) filters.maxPrice = new BigDecimal(under.group(1).replace(",", ""));
    Matcher above = Pattern.compile("(?:above|over|more than)[^\\d]*([\\d,]+)")
        .matcher(lower);
    if (above.find()) filters.minPrice = new BigDecimal(above.group(1).replace(",", ""));

    String[] keywords = {"phone", "mobile", "laptop", "headphone", "camera", "watch", "shoe", "shirt"};
    for (String keyword : keywords) {
      if (lower.contains(keyword)) {
        filters.category = keyword;
        break;
      }
    }
    return filters;
  }

  private boolean matchesFilters(Product product, Filters filters) {
    if (filters.maxPrice != null && product.getPrice().compareTo(filters.maxPrice) > 0) return false;
    if (filters.minPrice != null && product.getPrice().compareTo(filters.minPrice) < 0) return false;
    if (filters.category != null) {
      String searchable = ((product.getName() == null ? "" : product.getName()) + " "
          + (product.getDescription() == null ? "" : product.getDescription())).toLowerCase(Locale.ROOT);
      String category = filters.category.replaceAll("s$", "");
      if (!searchable.contains(category)) return false;
    }
    return true;
  }

  private String localChatAnswer(String question) {
    String lower = question.toLowerCase(Locale.ROOT);
    List<Product> catalog = products.findAll();
    if (catalog.isEmpty()) return "I could not find products in the catalog.";
    if (lower.contains("cheapest") || lower.contains("lowest")) {
      Product product = Collections.min(catalog, (left, right) -> left.getPrice().compareTo(right.getPrice()));
      return "The lowest-priced product is " + product.getName() + " at ₹" + product.getPrice() + ".";
    }
    if (lower.contains("expensive") || lower.contains("highest")) {
      Product product = Collections.max(catalog, (left, right) -> left.getPrice().compareTo(right.getPrice()));
      return "The highest-priced product is " + product.getName() + " at ₹" + product.getPrice() + ".";
    }

    String[] words = lower.replaceAll("[^a-z0-9 ]", " ").split("\\s+");
    Product match = catalog.stream()
        .filter(product -> {
          String searchable = ((product.getName() == null ? "" : product.getName()) + " "
              + (product.getDescription() == null ? "" : product.getDescription())).toLowerCase(Locale.ROOT);
          for (String word : words) {
            if (word.length() > 3 && searchable.contains(word)) return true;
          }
          return false;
        })
        .findFirst()
        .orElse(null);
    if (match != null) {
      return match.getName() + ": ₹" + match.getPrice() + ". "
          + (match.getDescription() == null ? "No description available." : match.getDescription());
    }
    return "I could not find a matching product in our catalog.";
  }

  private static class Filters {
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private String category;
  }
}
