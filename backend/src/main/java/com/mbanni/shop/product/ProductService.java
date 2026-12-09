package com.mbanni.shop.product;

import com.mbanni.shop.common.exception.BusinessException;
import com.mbanni.shop.common.exception.ErrorCode;
import com.mbanni.shop.order.OrderRepository;
import com.mbanni.shop.order.OrderStatus;
import com.mbanni.shop.product.command.CreateProductCommand;
import com.mbanni.shop.product.command.FilterProductCommand;
import com.mbanni.shop.product.command.UpdateProductCommand;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    public ProductService(ProductRepository productRepository, OrderRepository orderRepository) {
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public Product create(CreateProductCommand request) {

        String name = Product.validateName(request.name());

        Optional<Product> existingProduct = productRepository.findByNormalizedNameIgnoreCase(Product.normalizeName(name));
        if(existingProduct.isPresent()){
            throw BusinessException.forField(ErrorCode.PRODUCT_ALREADY_EXISTS,"name",
                    "Product already exists in the " + existingProduct.get().getProductStatus() + " list.");
        }

        Product product = new Product(name, request.price(), request.description(), request.images());

        Integer stock = request.stock();
        product.setStock(stock == null ? 0 : stock);

        // API accepts attributes when creating product. Not supported by front end
        product.setAttributes(request.attributes());

        return productRepository.save(product);
    }

    @Transactional(readOnly = true)
    public Product getProduct(Long id) {
        Product product = productRepository.findByIdAndStatus(id, ProductStatus.ACTIVE)
                .orElseThrow(()-> new BusinessException(ErrorCode.PRODUCT_NOT_FOUND));
        product.getImages().size();
        return  product;
    }


    @Transactional(readOnly = true)
    @PreAuthorize("hasRole('ADMIN')")
    public List<Product> getAdminProducts(ProductStatus status) {
        List<Product> products;
        if (status == null) {
            products = productRepository.findAll();
        } else {
            products = productRepository.findByStatus(status);
        }

        return initializeImages(products);
    }

    @Transactional(readOnly = true)
    public List<Product> getActive() {
        List<Product> products = productRepository.findByStatus(ProductStatus.ACTIVE);

        for (Product product : products) {
            product.getImages().size();
        }

        return products;
    }


    @Transactional(readOnly = true)
    public List<Product> filterProducts(FilterProductCommand command) {
        return initializeImages(
                productRepository.findAll(ProductSpecification.filter(command))
        );
    }

    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public Product updateProduct(Long id, UpdateProductCommand request) {

        Product product = productRepository.findByIdForUpdate(id).
                orElseThrow(()-> new BusinessException(ErrorCode.PRODUCT_NOT_FOUND));

        if (!Objects.equals(request.expectedVersion(), product.getVersion())) {
            throw new BusinessException(
                    ErrorCode.VERSION_MISMATCH,
                    "This product changed while you were editing it. Reload and try again."
            );
        }


        if(request.name()!= null) {
            String name = Product.validateName(request.name());

            if(!product.getNormalizedName().equalsIgnoreCase(name)
                    && productRepository.existsByNameIgnoreCase(name)) {
                throw BusinessException.forField(ErrorCode.PRODUCT_ALREADY_EXISTS,"name");
            }

            product.setName(name);
            product.setNormalizedName(Product.normalizeName(name));
        }

        if(request.price()!= null) {
            product.setPrice(request.price());
        }

        if(request.stock()!= null) {
            product.setStock(request.stock());
        }

        if(request.description()!= null) {
            product.setDescription(request.description());
        }

        if(request.images()!= null) {
            product.setImages(request.images());
        }

        if(request.attributes()!= null) {
            product.setAttributes(request.attributes());
        }

        product.getImages().size();
        return product;
    }

    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteProduct(Long id) {
        Product product = productRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.PRODUCT_NOT_FOUND));

        if (orderRepository.existsByStatusAndProductId(OrderStatus.PENDING, id)) {
            throw new BusinessException(ErrorCode.ILLEGAL_OPERATION,
                    "This product is reserved by a pending checkout. Archive it instead of deleting it.");
        }
        if(productRepository.existsInAnyCart(id)) {
            throw new BusinessException(ErrorCode.ILLEGAL_OPERATION,
                    "This product exists in a user's cart. Please archive instead of deleting.");
        }
        productRepository.delete(product);
    }

    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public void changeProductStatus(Long productId, ProductStatus status) {
        Product product = productRepository.findByIdForUpdate(productId)
                .orElseThrow(() -> new BusinessException(ErrorCode.PRODUCT_NOT_FOUND));

        if (status == ProductStatus.ACTIVE) {
            product.activate();
        } else if (status == ProductStatus.INACTIVE) {
            product.deactivate();
        } else if (status == ProductStatus.ARCHIVED) {
            product.archive();
        }
    }

    private List<Product> initializeImages(List<Product> products) {
        // Mapping currently happens after the service transaction ends.
        for (Product product : products) {
            product.getImages().size();
        }
        return products;
    }

}
