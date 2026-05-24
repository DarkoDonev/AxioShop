import {Component, OnInit} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from 'src/environments/environment';

type PublicShop = {id: number; slug: string; name: string};

@Component({
  selector: 'app-shop-directory',
  templateUrl: './shop-directory.component.html',
})
export class ShopDirectoryComponent implements OnInit {
  shops: PublicShop[] = [];
  isLoading = true;
  error = '';

  constructor(private http: HttpClient) {
  }

  ngOnInit(): void {
    this.http.get<PublicShop[]>(`${environment.apiUrl}/shops`).subscribe({
      next: shops => {
        this.shops = shops;
        this.isLoading = false;
      },
      error: () => {
        this.error = 'Неуспешно вчитување на продавниците.';
        this.isLoading = false;
      },
    });
  }
}
