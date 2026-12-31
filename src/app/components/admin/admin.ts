import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Category, Product, ProductInput } from '../../models/restaurant.models';
import { LocalDataService } from '../../services/local-data.service';
import { isValidImageUrl } from '../../utils/menu-utils';

@Component({
  selector: 'app-admin',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin {
  private readonly fb = inject(FormBuilder);
  private readonly data = inject(LocalDataService);

  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);
  readonly activeTab = signal<'categories' | 'products'>('categories');
  readonly editingCategory = signal<Category | null>(null);
  readonly editingProduct = signal<Product | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly message = signal('');
  readonly error = signal('');

  readonly categoryForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
  });

  readonly productForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    description: ['', [Validators.required]],
    categoryId: ['', [Validators.required]],
    price: [0, [Validators.required, Validators.min(0)]],
    imageUrl: ['', [this.imageUrlValidator]],
  });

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
    } catch {
      this.error.set('Unable to load admin data.');
    } finally {
      this.loading.set(false);
    }
  }

  setTab(tab: 'categories' | 'products'): void {
    this.activeTab.set(tab);
    this.message.set('');
    this.error.set('');
  }

  editCategory(category: Category): void {
    this.editingCategory.set(category);
    this.categoryForm.reset({ name: category.name });
  }

  cancelCategoryEdit(): void {
    this.editingCategory.set(null);
    this.categoryForm.reset({ name: '' });
  }

  async saveCategory(): Promise<void> {
    this.categoryForm.markAllAsTouched();
    if (this.categoryForm.invalid) return;
    const name = this.categoryForm.controls.name.value.trim();
    const editing = this.editingCategory();
    const duplicate = this.categories().some(
      (category) =>
        category.id !== editing?.id &&
        category.name.trim().toLowerCase() === name.toLowerCase(),
    );
    if (duplicate) {
      this.error.set('A category with this name already exists.');
      return;
    }

    this.saving.set(true);
    this.error.set('');
    try {
      if (editing) await this.data.updateCategory(editing.id, name);
      else await this.data.createCategory(name);
      this.message.set(editing ? 'Category updated.' : 'Category created.');
      this.cancelCategoryEdit();
      await this.load();
    } catch {
      this.error.set('Unable to save the category.');
    } finally {
      this.saving.set(false);
    }
  }

  async deleteCategory(category: Category): Promise<void> {
    if (!confirm(`Delete category "${category.name}"?`)) return;
    try {
      const productCount = await this.data.getCategoryProductCount(category.id);
      if (productCount > 0) {
        this.error.set('This category is used by products and cannot be deleted.');
        return;
      }
      await this.data.deleteCategory(category.id);
      this.message.set('Category deleted.');
      await this.load();
    } catch {
      this.error.set('Unable to delete the category.');
    }
  }

  editProduct(product: Product): void {
    this.editingProduct.set(product);
    this.productForm.reset({
      name: product.name,
      description: product.description,
      categoryId: product.categoryId,
      price: product.price,
      imageUrl: product.imageUrl,
    });
  }

  cancelProductEdit(): void {
    this.editingProduct.set(null);
    this.productForm.reset({
      name: '',
      description: '',
      categoryId: '',
      price: 0,
      imageUrl: '',
    });
  }

  async saveProduct(): Promise<void> {
    this.productForm.markAllAsTouched();
    if (this.categories().length === 0) {
      this.error.set('Create at least one category before adding products.');
      return;
    }
    if (this.productForm.invalid) return;
    const input: ProductInput = this.productForm.getRawValue();
    const editing = this.editingProduct();

    this.saving.set(true);
    this.error.set('');
    try {
      if (editing) await this.data.updateProduct(editing.id, input);
      else await this.data.createProduct(input);
      this.message.set(editing ? 'Product updated.' : 'Product created.');
      this.cancelProductEdit();
      await this.load();
    } catch {
      this.error.set('Unable to save the product.');
    } finally {
      this.saving.set(false);
    }
  }

  async deleteProduct(product: Product): Promise<void> {
    if (!confirm(`Delete product "${product.name}"?`)) return;
    try {
      await this.data.deleteProduct(product.id);
      this.message.set('Product deleted.');
      await this.load();
    } catch {
      this.error.set('Unable to delete the product.');
    }
  }

  categoryName(categoryId: string): string {
    return this.categories().find((category) => category.id === categoryId)?.name ?? 'Unknown';
  }

  private imageUrlValidator(control: AbstractControl): ValidationErrors | null {
    return isValidImageUrl(control.value ?? '') ? null : { imageUrl: true };
  }
}
