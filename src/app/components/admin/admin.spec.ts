import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Admin } from './admin';
import { LocalDataService } from '../../services/local-data.service';

describe('Admin local storage integration', () => {
  const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=';

  function chooseFile(fixture: ReturnType<typeof TestBed.createComponent<Admin>>, file: File): void {
    const input = fixture.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;
    Object.defineProperty(input, 'files', { configurable: true, value: { item: () => file } });
    input.dispatchEvent(new Event('change'));
  }

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({ imports: [Admin] }).compileComponents();
  });

  it('updates a seeded product with a local image and retains the change after reload', async () => {
    const fixture = TestBed.createComponent(Admin);
    await fixture.whenStable();
    fixture.detectChanges();

    fixture.componentInstance.setTab('products');
    const data = TestBed.inject(LocalDataService);
    const product = (await data.getProducts()).find((item) => item.id === 'caprese');
    expect(product).toBeDefined();
    fixture.componentInstance.editProduct(product!);
    fixture.componentInstance.productForm.controls.name.setValue('Updated Caprese');
    await fixture.componentInstance.saveProduct();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Product updated.');
    const reloaded = new LocalDataService();
    expect((await reloaded.getProducts()).find((item) => item.id === 'caprese')).toMatchObject({
      name: 'Updated Caprese',
      imageUrl: '/Images/Caprese.png',
    });
  });

  it('shows an error when browser storage cannot load', async () => {
    localStorage.setItem('tangy-restaurant-db', 'invalid');
    const fixture = TestBed.createComponent(Admin);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Unable to load admin data.');
  });

  it('creates and deletes a local user', async () => {
    const fixture = TestBed.createComponent(Admin);
    await fixture.whenStable();
    fixture.detectChanges();
    fixture.componentInstance.setTab('users');

    fixture.componentInstance.userForm.setValue({
      username: 'reviewer',
      password: 'review123',
      role: 'User',
    });
    fixture.componentInstance.saveUser();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('User created.');
    expect(fixture.componentInstance.users().some((user) => user.username === 'reviewer')).toBe(true);
  });

  it('creates and replaces a product image, preserving it when no replacement is selected', async () => {
    const fixture = TestBed.createComponent(Admin);
    await fixture.whenStable();
    fixture.componentInstance.setTab('products');
    fixture.detectChanges();
    fixture.componentInstance.productForm.patchValue({
      name: 'New dish', description: 'A new dish', categoryId: 'entree', price: 4,
    });
    const bytes = Uint8Array.from(atob(pngBase64), (char) => char.charCodeAt(0));
    chooseFile(fixture, new File([bytes], 'dish.png', { type: 'image/png' }));
    await fixture.componentInstance.saveProduct();
    fixture.detectChanges();

    const data = new LocalDataService();
    const created = (await data.getProducts()).find((product) => product.name === 'New dish');
    expect(created?.imageUrl).toBe(`data:image/png;base64,${pngBase64}`);

    fixture.componentInstance.editProduct(created!);
    fixture.componentInstance.productForm.controls.name.setValue('Renamed dish');
    await fixture.componentInstance.saveProduct();
    fixture.detectChanges();
    const preserved = (await data.getProducts()).find((product) => product.id === created!.id);
    expect(preserved?.imageUrl).toBe(created?.imageUrl);

    fixture.componentInstance.editProduct(preserved!);
    fixture.detectChanges();
    chooseFile(fixture, new File(['replacement'], 'new.webp', { type: 'image/webp' }));
    await fixture.componentInstance.saveProduct();
    expect((await data.getProducts()).find((product) => product.id === created!.id)?.imageUrl)
      .toBe('data:image/webp;base64,cmVwbGFjZW1lbnQ=');
  });

  it('rejects invalid and oversized files without saving the product', async () => {
    const fixture = TestBed.createComponent(Admin);
    await fixture.whenStable();
    fixture.componentInstance.setTab('products');
    fixture.detectChanges();
    fixture.componentInstance.productForm.patchValue({
      name: 'Invalid dish', description: 'Test', categoryId: 'entree', price: 1,
    });
    chooseFile(fixture, new File(['content'], 'file.txt', { type: 'text/plain' }));
    await fixture.componentInstance.saveProduct();
    expect(fixture.componentInstance.imageError()).toContain('PNG');
    chooseFile(fixture, new File([new Uint8Array(1024 * 1024 + 1)], 'big.png', { type: 'image/png' }));
    await fixture.componentInstance.saveProduct();
    expect(fixture.componentInstance.imageError()).toContain('1 MiB');
    expect((await new LocalDataService().getProducts()).some((product) => product.name === 'Invalid dish')).toBe(false);
  });

  it('reports a storage quota failure without saving the product', async () => {
    const fixture = TestBed.createComponent(Admin);
    await fixture.whenStable();
    fixture.componentInstance.setTab('products');
    fixture.detectChanges();
    fixture.componentInstance.productForm.patchValue({
      name: 'Quota dish', description: 'Test', categoryId: 'entree', price: 1,
    });
    chooseFile(fixture, new File(['test'], 'dish.png', { type: 'image/png' }));
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage full', 'QuotaExceededError');
    });
    try {
      await fixture.componentInstance.saveProduct();
      expect(fixture.componentInstance.error()).toContain('Browser storage is full');
      expect((await new LocalDataService().getProducts()).some((product) => product.name === 'Quota dish')).toBe(false);
    } finally {
      write.mockRestore();
    }
  });

  it('reports file read errors and retains the existing product image', async () => {
    const fixture = TestBed.createComponent(Admin);
    await fixture.whenStable();
    fixture.componentInstance.setTab('products');
    const product = (await new LocalDataService().getProducts()).find((item) => item.id === 'caprese')!;
    fixture.componentInstance.editProduct(product);
    fixture.detectChanges();
    chooseFile(fixture, new File(['test'], 'dish.png', { type: 'image/png' }));
    const read = vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(function (this: FileReader) {
      this.dispatchEvent(new ProgressEvent('error'));
    });
    try {
      await fixture.componentInstance.saveProduct();
      expect(fixture.componentInstance.error()).toContain('Unable to read the selected image');
      expect((await new LocalDataService().getProducts()).find((item) => item.id === product.id)?.imageUrl)
        .toBe(product.imageUrl);
    } finally {
      read.mockRestore();
    }
  });
});
