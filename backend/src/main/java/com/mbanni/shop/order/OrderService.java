package com.mbanni.shop.order;

import com.mbanni.shop.common.exception.BusinessException;
import com.mbanni.shop.common.exception.ErrorCode;
import com.mbanni.shop.order.dto.OrderDetailsDto;
import com.mbanni.shop.order.dto.OrderItemDto;
import com.mbanni.shop.order.dto.OrderSummaryDto;
import com.mbanni.shop.order.mapper.OrderMapper;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderMapper orderMapper;

    public OrderService(OrderRepository orderRepository, OrderMapper orderMapper) {
        this.orderRepository = orderRepository;
        this.orderMapper = orderMapper;
    }

    public Order getOrder(Long userId, String sessionId) {
        return orderRepository.findByUserIdAndStripeSessionId(userId, sessionId)
                .orElseThrow(() -> new BusinessException(ErrorCode.ORDER_NOT_FOUND));
    }

    @Transactional(readOnly = true)
    public OrderDetailsDto details(long userId, long orderId) {
        Order order = orderRepository.findByIdAndUser_Id(orderId, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.ORDER_NOT_FOUND));

        return orderMapper.toDetails(order);
    }

    @Transactional(readOnly = true)
    public List<OrderDetailsDto> history(long userId, int page) {
        return orderRepository.findByUser_IdOrderByIdDesc(userId, PageRequest.of(page, 10))
                .stream().map(orderMapper::toDetails).toList();
    }
}
