package com.sece.shoppingai.repository;

import com.sece.shoppingai.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {}
