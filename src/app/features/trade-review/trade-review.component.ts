import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { DbService } from '../../core/services/db.service';
import { Review } from '../../core/models';

interface ReviewViewModel extends Review {
  operation?: {
    market?: string;
    strategy?: string;
    entryDate?: string;
  };
}

@Component({
  selector: 'app-trade-review',
  standalone: true,
  imports: [MatCardModule, MatExpansionModule, DatePipe],
  templateUrl: './trade-review.component.html',
  styleUrl: './trade-review.component.scss',
})
export class TradeReviewComponent {
  private readonly db = inject(DbService);

  readonly reviewsWithOperations = computed<ReviewViewModel[]>(() => {
    const userOperations = this.db.userEntities(this.db.operations());
    const userReviews = this.db.userEntities(this.db.reviews());
    return userReviews.map((review) => {
      const operation = userOperations.find((op) => op.id === review.operationId);
      return {
        ...review,
        operation: operation
          ? {
              market: operation.market,
              strategy: operation.strategy,
              entryDate: operation.entryDate,
            }
          : undefined,
      };
    });
  });
}
