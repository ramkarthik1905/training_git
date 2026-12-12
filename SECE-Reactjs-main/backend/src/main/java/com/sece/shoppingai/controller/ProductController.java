package com.sece.shoppingai.controller;

import com.sece.shoppingai.dto.ProductDtos.ProductRequest;
import com.sece.shoppingai.entity.Product;
import com.sece.shoppingai.repository.ProductRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/products")
public class ProductController {
  private final ProductRepository products;

  public ProductController(ProductRepository products) {
    this.products = products;
  }

  @GetMapping
  public List<Product> all() {
    return products.findAll();
  }

  @GetMapping("/{id}")
  public Product one(@PathVariable Long id) {
    return products.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "product not found"));
  }

  @PostMapping
  public ResponseEntity<String> create(@Valid @RequestBody ProductRequest request) {
    if (request.id() != null && products.existsById(request.id())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "product with id " + request.id() + " already exists");
    }
    Product product = new Product(
        request.name(),
        request.price(),
        request.image(),
        request.description()
    );
    if (request.id() != null) product.setId(request.id());
    products.save(product);
    return ResponseEntity.ok("product is stored");
  }

  @PutMapping("/{id}")
  public ResponseEntity<String> update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
    Product product = products.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "product not found"));
    product.setName(request.name());
    product.setPrice(request.price());
    product.setImage(request.image());
    product.setDescription(request.description());
    products.save(product);
    return ResponseEntity.ok("product is updated");
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<String> delete(@PathVariable Long id) {
    if (!products.existsById(id)) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "product not found");
    }
    products.deleteById(id);
    return ResponseEntity.ok("deleted");
  }
}
