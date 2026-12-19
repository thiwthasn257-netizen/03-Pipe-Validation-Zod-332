import { Injectable, NotFoundException } from '@nestjs/common';
import { books as initialBooks, type Book } from './books.data.js';
import type { CreateBookDto, UpdateBookDto } from './schemas/book.schema.js';

@Injectable()
export class BooksService {
  private readonly books: Book[] = initialBooks.map((book) => ({ ...book }));
  private nextId = Math.max(0, ...this.books.map((book) => book.id)) + 1;

  findAll(category: Book['category'] | undefined, page: number, limit: number) {
    const filteredBooks = category
      ? this.books.filter((book) => book.category === category)
      : this.books;
    const total = filteredBooks.length;
    const start = (page - 1) * limit;

    return {
      data: filteredBooks.slice(start, start + limit),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  search(query: string) {
    const normalizedQuery = query.toLocaleLowerCase();
    return this.books.filter(
      (book) =>
        book.title.toLocaleLowerCase().includes(normalizedQuery) ||
        book.author.toLocaleLowerCase().includes(normalizedQuery),
    );
  }

  findOne(id: number) {
    const book = this.books.find((item) => item.id === id);
    if (!book) {
      throw new NotFoundException(`ไม่พบหนังสือรหัส ${id}`);
    }
    return book;
  }

  create(input: CreateBookDto) {
    const book: Book = { id: this.nextId++, ...input };
    this.books.push(book);
    return book;
  }

  update(id: number, input: UpdateBookDto) {
    const book = this.findOne(id);
    Object.assign(book, input);
    return book;
  }

  remove(id: number) {
    const index = this.books.findIndex((book) => book.id === id);
    if (index === -1) {
      throw new NotFoundException(`ไม่พบหนังสือรหัส ${id}`);
    }
    this.books.splice(index, 1);
  }
}
