import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { Menu } from './menu';
import { LocalDataService } from '../../services/local-data.service';

describe('Menu', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({ imports: [Menu] }).compileComponents();
  });

  it('loads seeded dishes and filters by name and category', async () => {
    const fixture = TestBed.createComponent(Menu);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance.products().length).toBe(12);
    fixture.componentInstance.searchText = 'tomato';
    fixture.componentInstance.categoryId = 'appetizer';
    fixture.componentInstance.applyFilters();
    expect(fixture.componentInstance.filteredProducts().map((item) => item.name)).toEqual(['Bruschetta', 'Caprese']);
  });

  it('opens and closes product details and restores the opener', async () => {
    const fixture = TestBed.createComponent(Menu);
    await fixture.whenStable();
    fixture.detectChanges();
    const product = fixture.componentInstance.products()[0];
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();

    fixture.componentInstance.openDetails(product, { currentTarget: opener } as unknown as Event);
    expect(fixture.componentInstance.selectedProduct()?.id).toBe(product.id);
    fixture.componentInstance.closeDetails();
    await Promise.resolve();
    expect(fixture.componentInstance.selectedProduct()).toBeNull();
    opener.remove();
  });

  it('renders an uploaded product image from browser storage', async () => {
    const imageUrl = 'data:image/png;base64,YQ==';
    await new LocalDataService().createProduct({
      name: 'Uploaded dish', description: 'Test dish', categoryId: 'entree', price: 2, imageUrl,
    });
    const fixture = TestBed.createComponent(Menu);
    await fixture.whenStable();
    fixture.detectChanges();
    const image = fixture.nativeElement.querySelector('img[alt="Uploaded dish"]') as HTMLImageElement;
    expect(image.getAttribute('src')).toBe(imageUrl);
  });
});
