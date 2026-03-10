import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from './entities/cart.entity';
import { Product } from '../products/entities/product.entity';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class CartsService {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartRepository: Repository<CartItem>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) { }

  async addToCart(user: any, addToCartDto: AddToCartDto) {
    try {
      const { productId, quantity } = addToCartDto;
      const userId = user.id || user.sub;

      const product = await this.productRepository.findOneBy({ id: productId });
      if (!product) {
        throw new NotFoundException('Product not found');
      }

      // Buscar si ya existe el item en el carrito
      let cartItem = await this.cartRepository.findOne({
        where: { userId, productId },
      });

      // Validación de stock (la cantidad ya viene calculada del frontend)
      if (quantity > product.stock) {
        throw new BadRequestException(
          `Insufficient stock. Available: ${product.stock}`,
        );
      }

      if (cartItem) {
        // Ahora asignamos la cantidad absoluta que viene del DTO
        cartItem.quantity = quantity;
      } else {
        cartItem = this.cartRepository.create({
          userId,
          product,
          quantity,
        });
      }

      return await this.cartRepository.save(cartItem);
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  }

  async getCart(user: User) {
    return this.cartRepository.find({
      where: { userId: user.id },
      relations: ['product'],
    });
  }

  async remove(id: string, user: User) {
    const cartItem = await this.cartRepository.findOneBy({ id, userId: user.id });
    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }
    return this.cartRepository.remove(cartItem);
  }
}
