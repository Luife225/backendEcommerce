import { Injectable, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CartItem } from '../carts/entities/cart.entity';
import { Product } from '../products/entities/product.entity';
import { OrderStatus } from '../common/enums/order-status.enum';

@Injectable()
export class OrdersService {
  constructor(private dataSource: DataSource) {}

  async create(user: any) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Get cart items
      const cartItems = await queryRunner.manager.find(CartItem, {
        where: { userId: user.id },
        relations: ['product'],
      });

      if (!cartItems || cartItems.length === 0) {
        throw new BadRequestException('El carrito está vacío');
      }

      let total = 0;
      const orderItemsToSave: OrderItem[] = [];
      const productsToUpdate: Product[] = [];

      // 2. Process cart items
      for (const item of cartItems) {
        const product = item.product;

        if (product.stock < item.quantity) {
          throw new BadRequestException(`Sin stock suficiente para el producto: ${product.name}`);
        }

        product.stock -= item.quantity;
        productsToUpdate.push(product);

        const price = Number(product.price);
        total += price * item.quantity;

        const orderItem = queryRunner.manager.create(OrderItem, {
          productId: product.id,
          quantity: item.quantity,
          price: price,
        });
        orderItemsToSave.push(orderItem);
      }

      // 3. Update stock
      await queryRunner.manager.save(Product, productsToUpdate);

      // 4. Create Order
      const order = queryRunner.manager.create(Order, {
        userId: user.id,
        total,
        status: OrderStatus.PENDING,
      });
      const savedOrder = await queryRunner.manager.save(Order, order);

      // 5. Link OrderItems and save
      for (const orderItem of orderItemsToSave) {
        orderItem.orderId = savedOrder.id;
      }
      await queryRunner.manager.save(OrderItem, orderItemsToSave);

      // 6. Clear cart
      await queryRunner.manager.delete(CartItem, { userId: user.id });

      // Commit
      await queryRunner.commitTransaction();

      return await queryRunner.manager.findOne(Order, {
        where: { id: savedOrder.id },
        relations: ['items', 'items.product'],
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  findAll() {
    return this.dataSource.getRepository(Order).find({ relations: ['items'] });
  }

  findAllByUser(userId: string) {
    return this.dataSource.getRepository(Order).find({
      where: { userId },
      relations: ['items', 'items.product'],
    });
  }

  findOne(id: string) {
    return this.dataSource.getRepository(Order).findOne({ 
      where: { id }, 
      relations: ['items', 'items.product'] 
    });
  }

  remove(id: string) {
    return this.dataSource.getRepository(Order).delete(id);
  }
}
