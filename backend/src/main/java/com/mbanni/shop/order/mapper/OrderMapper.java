package com.mbanni.shop.order.mapper;

import com.mbanni.shop.order.Order;
import com.mbanni.shop.order.OrderItem;
import com.mbanni.shop.order.dto.OrderDetailsDto;
import com.mbanni.shop.order.dto.OrderItemDto;
import org.springframework.stereotype.Component;

import java.util.Comparator;
import java.util.List;
@Component
public class OrderMapper {

    public OrderDetailsDto toDetails(Order order) {
        List<OrderItemDto> items = order.getItems().stream()
                .sorted(Comparator.comparing(OrderItem::getId, Comparator.nullsLast(Long::compareTo)))
                .map(item -> new OrderItemDto(
                        item.getProductIdSnapshot(),
                        item.getProductNameSnapshot(),
                        item.getQuantity(),
                        item.getPrice(),
                        item.getLineTotal(),
                        item.getProductImageUrlSnapshot()
                ))
                .toList();
        return new OrderDetailsDto(
                order.getId(),
                order.getStatus(),
                order.getCreatedAt(),
                order.getPaidAt(),
                order.getTotal(),
                items
        );
    }
}
