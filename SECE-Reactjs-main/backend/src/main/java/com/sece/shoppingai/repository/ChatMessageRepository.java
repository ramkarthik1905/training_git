package com.sece.shoppingai.repository;

import com.sece.shoppingai.entity.ChatMessage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
  List<ChatMessage> findTop20ByOwnerEmailOrderByCreatedAtDesc(String ownerEmail);
}
