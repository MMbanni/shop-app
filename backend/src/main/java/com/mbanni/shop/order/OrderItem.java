package com.mbanni.shop.order;

import com.mbanni.shop.common.exception.BusinessException;
import com.mbanni.shop.common.exception.ErrorCode;
import jakarta.persistence.*;
import java.math.BigDecimal;

import static com.mbanni.shop.common.Constants.*;

@Entity
@Table(name = "order_item")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "order_id")
    private Order order;

    // Snapshots in case price changes in future

    private Long sourceCartItemId;
    private Long productIdSnapshot;
    private String productNameSnapshot;

    @Column(name = "product_image_url_snapshot", length = URL_MAX_LENGTH)
    private String productImageUrlSnapshot;

    private int quantity;

    @Column(nullable = false, precision = PRICE_PRECISION, scale = SCALE)
    private BigDecimal price;

    @Column(nullable = false, precision = LINE_TOTAL_PRECISION, scale = SCALE)
    private BigDecimal lineTotal;

    protected OrderItem() {
    }

    public OrderItem(Long sourceCartItemId,Long productIdSnapshot, String productNameSnapshot, String productImageUrlSnapshot, int quantity, BigDecimal price) {
        if (quantity < 1) {
            throw new BusinessException(ErrorCode.INVALID_QUANTITY);
        }
        this.sourceCartItemId=sourceCartItemId;
        this.productIdSnapshot = productIdSnapshot;
        this.productNameSnapshot = productNameSnapshot;
        this.productImageUrlSnapshot = productImageUrlSnapshot;
        this.quantity = quantity;
        this.price = price;
        this.lineTotal = price.multiply(BigDecimal.valueOf(quantity));
    }

    public void setOrder(Order order) {
        this.order = order;
    }

    public Long getId() {
        return id;
    }

    public Long getSourceCartItemId() {
        return sourceCartItemId;
    }

    public Long getProductIdSnapshot() {
        return productIdSnapshot;
    }

    public String getProductNameSnapshot() {
        return productNameSnapshot;
    }

    public String getProductImageUrlSnapshot() {
        return productImageUrlSnapshot;
    }

    public int getQuantity() {
        return quantity;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public BigDecimal getLineTotal() {
        return lineTotal;
    }
}
