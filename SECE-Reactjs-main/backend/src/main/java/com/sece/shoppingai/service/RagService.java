package com.sece.shoppingai.service;

import com.sece.shoppingai.entity.Product;
import com.sece.shoppingai.repository.ProductRepository;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;

@Service
public class RagService {
  private final ProductRepository products;
  private final ObjectProvider<EmbeddingModel> embeddingModels;
  private final List<Chunk> index = new ArrayList<>();
  private String indexedSignature = "";

  public RagService(ProductRepository products, ObjectProvider<EmbeddingModel> embeddingModels) {
    this.products = products;
    this.embeddingModels = embeddingModels;
  }

  public synchronized List<RetrievedChunk> retrieve(String query, int limit) {
    refreshIndex();
    if (index.isEmpty()) return List.of();

    float[] queryEmbedding = null;
    try {
      EmbeddingModel embeddingModel = embeddingModels.getIfAvailable();
      if (embeddingModel != null) queryEmbedding = embeddingModel.embed(query);
    } catch (Exception ignored) {
      queryEmbedding = null;
    }

    final float[] queryVector = queryEmbedding;
    return index.stream()
        .map(chunk -> new RetrievedChunk(
            chunk.productId(),
            chunk.name(),
            chunk.price(),
            chunk.text(),
            queryVector != null && chunk.embedding() != null
                ? cosineSimilarity(queryVector, chunk.embedding())
                : lexicalSimilarity(query, chunk),
            queryVector != null && chunk.embedding() != null ? "embedding" : "lexical"))
        .sorted(Comparator.comparingDouble(RetrievedChunk::score).reversed())
        .limit(Math.max(1, limit))
        .toList();
  }

  private synchronized void refreshIndex() {
    List<Product> catalog = products.findAll();
    String signature = catalog.stream()
        .map(product -> product.getId() + "|" + product.getName() + "|" + product.getPrice() + "|"
            + product.getDescription())
        .sorted()
        .collect(Collectors.joining("\n"));

    if (signature.equals(indexedSignature)) return;

    index.clear();
    EmbeddingModel embeddingModel = embeddingModels.getIfAvailable();
    List<String> texts = catalog.stream()
        .map(this::chunkText)
        .toList();
    List<float[]> embeddings = null;
    if (embeddingModel != null) {
      try {
        embeddings = embeddingModel.embed(texts);
      } catch (Exception ignored) {
        embeddings = null;
      }
    }

    for (int i = 0; i < catalog.size(); i++) {
      Product product = catalog.get(i);
      index.add(new Chunk(
          product.getId(),
          product.getName(),
          product.getPrice().toPlainString(),
          chunkText(product),
          embeddings != null && i < embeddings.size() ? embeddings.get(i) : null));
    }
    indexedSignature = signature;
  }

  private String chunkText(Product product) {
    return "Product: " + product.getName()
        + "\nPrice: ₹" + product.getPrice()
        + "\nDescription: " + (product.getDescription() == null ? "No description available." : product.getDescription());
  }

  private double lexicalSimilarity(String query, Chunk chunk) {
    Set<String> queryTerms = terms(query);
    Set<String> chunkTerms = terms(chunk.text());
    if (queryTerms.isEmpty()) return 0;

    double overlap = queryTerms.stream()
        .filter(chunkTerms::contains)
        .count();
    double score = overlap / queryTerms.size();
    if (terms(chunk.name()).stream().anyMatch(queryTerms::contains)) score += 0.35;
    return score;
  }

  private Set<String> terms(String text) {
    Set<String> terms = new HashSet<>();
    for (String term : text.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", " ").split("\\s+")) {
      if (term.length() > 2) terms.add(term);
    }
    return terms;
  }

  private double cosineSimilarity(float[] left, float[] right) {
    int length = Math.min(left.length, right.length);
    double dot = 0;
    double leftMagnitude = 0;
    double rightMagnitude = 0;
    for (int i = 0; i < length; i++) {
      dot += left[i] * right[i];
      leftMagnitude += left[i] * left[i];
      rightMagnitude += right[i] * right[i];
    }
    if (leftMagnitude == 0 || rightMagnitude == 0) return 0;
    return dot / (Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude));
  }

  public record RetrievedChunk(
      Long productId,
      String name,
      String price,
      String text,
      double score,
      String retrievalMode) {}

  private record Chunk(Long productId, String name, String price, String text, float[] embedding) {}
}
