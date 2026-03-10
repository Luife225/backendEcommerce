import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';
import * as fs from 'fs';
import { join } from 'path';

@Injectable()
export class ProductsService {
    constructor(
        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,
    ) { }

    async create(createProductDto: CreateProductDto, file?: Express.Multer.File): Promise<Product> {
        const images = createProductDto.images || [];
        if (file) {
            const imageUrl = `http://localhost:3000/static/products/${file.filename}`;
            images.push(imageUrl);
        }

        const product = this.productRepository.create({
            ...createProductDto,
            images,
        });
        return await this.productRepository.save(product);
    }

    async findAll(): Promise<Product[]> {
        return await this.productRepository.find();
    }

    async findOne(id: string): Promise<Product> {
        const product = await this.productRepository.findOneBy({ id });
        if (!product) {
            throw new NotFoundException(`Product with ID ${id} not found`);
        }
        return product;
    }

    async update(id: string, updateProductDto: UpdateProductDto, file?: Express.Multer.File): Promise<Product> {
        const product = await this.findOne(id);

        const images = updateProductDto.images || product.images || [];
        if (file) {
            const imageUrl = `http://localhost:3000/static/products/${file.filename}`;
            images.push(imageUrl);
        }

        const updatedProduct = Object.assign(product, {
            ...updateProductDto,
            images,
        });
        return await this.productRepository.save(updatedProduct);
    }

    async remove(id: string): Promise<void> {
        const product = await this.findOne(id);

        // Borrar archivos físicos
        if (product.images && product.images.length > 0) {
            product.images.forEach((imageUrl) => {
                const fileName = imageUrl.split('/').pop();
                if (fileName) {
                    const filePath = join(process.cwd(), 'static', 'products', fileName);
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                    }
                }
            });
        }

        await this.productRepository.remove(product);
    }

    async seedDatabase(): Promise<Product[]> {
        const categories = ['Electronics', 'Home', 'Lifestyle', 'Fashion', 'Accessories'];
        const productsToSeed: Product[] = [];

        for (let i = 1; i <= 20; i++) {
            const category = categories[Math.floor(Math.random() * categories.length)];
            const product = this.productRepository.create({
                name: `Product Sample ${i}`,
                description: `This is a high-quality description for Product ${i}. Built for durability and style.`,
                price: Number((Math.random() * 500 + 20).toFixed(2)),
                stock: 15,
                category: category,
                images: [`https://picsum.photos/seed/${i}/400/400`],
            });
            productsToSeed.push(product);
        }

        return await this.productRepository.save(productsToSeed);
    }
}
