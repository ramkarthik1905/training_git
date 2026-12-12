package com.sece.shoppingai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.util.List;

public class ProductDtos {
  public record ProductRequest(
      Long id,
      @NotBlank String name,
      @NotNull @Positive BigDecimal price,
      @NotBlank String image,
      String description
  ) {}
  public record GenerateDescriptionRequest(@NotBlank String name, BigDecimal price) {}
  public record DescriptionResponse(String description) {}
  public record SmartSearchRequest(@NotBlank String query) {}
  public record SmartSearchResponse(java.util.List<com.sece.shoppingai.entity.Product> products, String message) {}
  public record ChatRequest(@NotBlank String message, java.util.List<ChatHistoryItem> history) {}
  public record ChatHistoryItem(String role, String content) {}
  public record RagChunk(Long productId, String name, String price, String text, double score, String retrievalMode) {}
  public record RagSearchRequest(@NotBlank String query) {}
  public record RagSearchResponse(List<RagChunk> results) {}
  public record ChatResponse(
      String answer,
      List<RagChunk> sources,
      String intent,
      Double confidence,
      String modelType
  ) {}
}
