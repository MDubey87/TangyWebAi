import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { Admin } from './admin';
import { LocalDataService } from '../../services/local-data.service';

describe('Admin local storage integration', () => {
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
});
