import { Controller, Get, Post, Body, Param, Delete, UseGuards, Req, Patch } from '@nestjs/common';
import { CartsService } from './carts.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('carts')
@UseGuards(JwtAuthGuard)
export class CartsController {
  constructor(private readonly cartsService: CartsService) { }

  @Post()
  addToCart(@Req() req: any, @Body() addToCartDto: AddToCartDto) {
    return this.cartsService.addToCart(req.user, addToCartDto);
  }

  @Get()
  getCart(@Req() req: any) {
    return this.cartsService.getCart(req.user);
  }


  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    return this.cartsService.remove(id, req.user);
  }
}
