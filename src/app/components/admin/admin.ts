import { Component, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Category, Product, ProductInput, User, UserInput, UserRole } from '../../models/restaurant.models';
import { LocalDataService } from '../../services/local-data.service';
import { AuthService } from '../../services/auth.service';
import { isValidImageUrl, MAX_IMAGE_BYTES } from '../../utils/menu-utils';

@Component({
  selector: 'app-admin',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin {
  private readonly fb = inject(FormBuilder);
  private readonly data = inject(LocalDataService);
  private readonly auth = inject(AuthService);

  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);
  readonly users = signal<User[]>([]);
  readonly activeTab = signal<'categories' | 'products' | 'users'>('categories');
  readonly editingCategory = signal<Category | null>(null);
  readonly editingProduct = signal<Product | null>(null);
  readonly editingUser = signal<User | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly message = signal('');
  readonly error = signal('');
  readonly imageError = signal('');
  readonly selectedImage = signal<File | null>(null);

  @ViewChild('imageInput') private imageInput?: ElementRef<HTMLInputElement>;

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

  readonly userForm = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['User' as UserRole, [Validators.required]],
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
      this.users.set(this.auth.getUsers());
    } catch {
      this.error.set('Unable to load admin data.');
    } finally {
      this.loading.set(false);
    }
  }

  setTab(tab: 'categories' | 'products' | 'users'): void {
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
    this.clearSelectedImage();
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
    this.clearSelectedImage();
    this.editingProduct.set(null);
    this.productForm.reset({
      name: '',
      description: '',
      categoryId: '',
      price: 0,
      imageUrl: '',
    });
  }

  selectImage(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const file = input.files?.item(0) ?? null;
    this.selectedImage.set(null);
    this.imageError.set('');
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(file.type)) {
      this.imageError.set('Select a PNG, JPEG, GIF, or WebP image.');
    } else if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
      this.imageError.set('The image must be non-empty and no larger than 1 MiB.');
    } else {
      this.selectedImage.set(file);
    }
  }

  private clearSelectedImage(): void {
    this.selectedImage.set(null);
    this.imageError.set('');
    if (this.imageInput) this.imageInput.nativeElement.value = '';
  }

  private readImage(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string' && isValidImageUrl(reader.result)) {
          resolve(reader.result);
        } else {
          reject(new Error('Unable to read the selected image.'));
        }
      };
      reader.onerror = () => reject(new Error('Unable to read the selected image.'));
      reader.onabort = () => reject(new Error('Unable to read the selected image: reading was cancelled.'));
      reader.readAsDataURL(file);
    });
  }

  async saveProduct(): Promise<void> {
    this.productForm.markAllAsTouched();
    if (this.categories().length === 0) {
      this.error.set('Create at least one category before adding products.');
      return;
    }
    if (this.productForm.invalid || this.imageError() || this.saving()) return;
    const input: ProductInput = this.productForm.getRawValue();
    const editing = this.editingProduct();

    this.saving.set(true);
    this.error.set('');
    try {
      const image = this.selectedImage();
      if (image) input.imageUrl = await this.readImage(image);
      if (editing) await this.data.updateProduct(editing.id, input);
      else await this.data.createProduct(input);
      this.message.set(editing ? 'Product updated.' : 'Product created.');
      this.cancelProductEdit();
      await this.load();
    } catch (error) {
      this.error.set(
        error instanceof DOMException && error.name === 'QuotaExceededError'
          ? 'Browser storage is full. Free up space or choose a smaller image.'
          : error instanceof Error && error.message.startsWith('Unable to read')
            ? error.message
            : 'Unable to save the product. Please try again.',
      );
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

  editUser(user: User): void {
    this.editingUser.set(user);
    this.userForm.reset({
      username: user.username,
      password: user.password,
      role: user.role,
    });
  }

  cancelUserEdit(): void {
    this.editingUser.set(null);
    this.userForm.reset({ username: '', password: '', role: 'User' });
  }

  saveUser(): void {
    this.userForm.markAllAsTouched();
    if (this.userForm.invalid) return;
    const input: UserInput = this.userForm.getRawValue();
    const editing = this.editingUser();
    this.saving.set(true);
    this.error.set('');
    try {
      if (editing) this.auth.updateUser(editing.id, input);
      else this.auth.createUser(input);
      this.message.set(editing ? 'User updated.' : 'User created.');
      this.cancelUserEdit();
      this.load();
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to save the user.');
    } finally {
      this.saving.set(false);
    }
  }

  deleteUser(user: User): void {
    if (!confirm(`Delete user "${user.username}"?`)) return;
    try {
      if (this.auth.currentUser()?.id === user.id) {
        this.error.set('The currently signed-in user cannot be deleted.');
        return;
      }
      this.auth.deleteUser(user.id);
      this.message.set('User deleted.');
      this.load();
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to delete the user.');
    }
  }

  categoryName(categoryId: string): string {
    return this.categories().find((category) => category.id === categoryId)?.name ?? 'Unknown';
  }

  private imageUrlValidator(control: AbstractControl): ValidationErrors | null {
    return isValidImageUrl(control.value ?? '') ? null : { imageUrl: true };
  }
}
