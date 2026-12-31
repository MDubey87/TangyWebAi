import { Component, HostListener, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Category, Product } from '../../models/restaurant.models';
import { LocalDataService } from '../../services/local-data.service';
import { filterProducts } from '../../utils/menu-utils';

@Component({
  selector: 'app-menu',
  imports: [CommonModule, FormsModule],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu {
  private readonly data = inject(LocalDataService);

  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);
  readonly filteredProducts = signal<Product[]>([]);
  readonly selectedProduct = signal<Product | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  searchText = '';
  categoryId = '';

  private opener: HTMLElement | null = null;

  constructor() {
    void this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      const [categories, products] = await Promise.all([
        this.data.getCategories(),
        this.data.getProducts(),
      ]);
      this.categories.set(categories);
      this.products.set(products);
      this.applyFilters();
    } catch {
      this.error.set('Unable to load the menu. Please try again.');
    } finally {
      this.loading.set(false);
    }
  }

  applyFilters(): void {
    this.filteredProducts.set(
      filterProducts(this.products(), this.searchText, this.categoryId),
    );
  }

  categoryName(categoryId: string): string {
    return this.categories().find((category) => category.id === categoryId)?.name ?? 'Uncategorized';
  }

  openDetails(product: Product, event: Event): void {
    this.opener = event.currentTarget as HTMLElement;
    this.selectedProduct.set(product);
  }

  closeDetails(): void {
    this.selectedProduct.set(null);
    queueMicrotask(() => this.opener?.focus());
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.selectedProduct()) this.closeDetails();
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = '/favicon.ico';
  }
}
