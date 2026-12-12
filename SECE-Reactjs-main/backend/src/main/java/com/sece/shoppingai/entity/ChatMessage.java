package com.sece.shoppingai.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "chat_messages")
public class ChatMessage {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false)
  private String ownerEmail;

  @Column(nullable = false)
  private String role;

  @Column(nullable = false, length = 4000)
  private String content;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public ChatMessage() {}

  public ChatMessage(String ownerEmail, String role, String content) {
    this.ownerEmail = ownerEmail;
    this.role = role;
    this.content = content;
  }

  public String getOwnerEmail() { return ownerEmail; }
  public String getRole() { return role; }
  public String getContent() { return content; }
  public java.time.Instant getCreatedAt() { return createdAt; }
}
