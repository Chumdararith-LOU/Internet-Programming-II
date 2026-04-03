import { Body, Controller, Post } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { EventPattern, Payload } from '@nestjs/microservices';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  createOrder(@Body() body: any) {
    return this.ordersService.createOrder(body);
  }

  @EventPattern('order_created')
  handleOrderCreatedEvent(@Payload() data: any) {
    console.log('\n[MICROSERVICE] TCP Event Received!');
    console.log('Processing order data asynchronously:', data);
  }
}
