import {
  Component,
  inject,
  // signal,
  // OnInit,
  // OnChanges,
  input,
  // signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLinkWithHref } from '@angular/router';
import { ProductComponent } from '@products/components/product/product.component';
import { Product } from '@shared/models/product.model';
import { CartService } from '@shared/services/cart.service';
import { ProductService } from '@shared/services/product.service';
import { CategoryService } from '@shared/services/category.service';
import { Category } from '@shared/models/category.model';
import { rxResource } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Component({
  selector: 'app-list',
  imports: [CommonModule, ProductComponent, RouterLinkWithHref],
  templateUrl: './list.component.html',
})
export default class ListComponent {
  private cartService = inject(CartService);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  readonly slug = input<string>();
  private readonly allowedCategorySlugs = new Set([
    'clothes',
    'furniture',
    'shoes',
    'miscellaneous',
  ]);

  // products = signal<Product[]>([]);
  // loadingProducts = signal(false);
  // errorProducts = signal('');
  // categories = signal<Category[]>([]);

  // $categories = toSignal(this.categoryService.getAll(), {
  //   initialValue: [],
  // });

  categoriesResource = rxResource({
    loader: () =>
      this.categoryService
        .getAll()
        .pipe(map((categories) => this.filterAllowedCategories(categories))),
  });

  productsResource = rxResource({
    request: () => ({ category_slug: this.slug() }),
    loader: ({ request }) => this.productService.getProducts(request),
  });

  // ngOnInit() {
  //   this.getCategories();
  // }

  // ngOnChanges() {
  //   this.getProducts();
  // }

  addToCart(product: Product) {
    this.cartService.addToCart(product);
  }

  // private getProducts() {
  //   this.loadingProducts.set(true);
  //   this.productService.getProducts({ category_slug: this.slug() }).subscribe({
  //     next: (products) => {
  //       this.products.set(products);
  //       this.loadingProducts.set(false);
  //     },
  //     error: (error) => {
  //       this.errorProducts.set(error.message);
  //       this.loadingProducts.set(false);
  //       this.products.set([]);
  //     },
  //   });
  // }

  resetCategories() {
    this.categoriesResource.set([]);
  }

  reloadCategories() {
    this.categoriesResource.reload();
  }

  reloadProducts() {
    this.productsResource.reload();
  }

  private filterAllowedCategories(categories: Category[]): Category[] {
    return Array.from(
      new Map(
        categories
          .filter((category) =>
            this.allowedCategorySlugs.has(this.normalizeSlug(category.slug)),
          )
          .map((category) => [this.normalizeSlug(category.slug), category]),
      ).values(),
    );
  }

  private normalizeSlug(slug: string): string {
    return slug.trim().toLowerCase();
  }

  // private getCategories() {
  //   this.categoryService.getAll().subscribe({
  //     next: (data) => {
  //       const filteredCategories = data.filter((category) => {
  //         const normalizedName = category.name.trim().toLowerCase();
  //         const normalizedSlug = category.slug.trim().toLowerCase();

  //         return (
  //           this.allowedCategoryNames.has(normalizedName) ||
  //           this.allowedCategoryNames.has(normalizedSlug)
  //         );
  //       });

  //       const uniqueCategories = Array.from(
  //         new Map(
  //           filteredCategories.map((category) => [
  //             category.slug.toLowerCase(),
  //             category,
  //           ]),
  //         ).values(),
  //       );

  //       this.categories.set(uniqueCategories);
  //     },
  //   });
  // }
}
