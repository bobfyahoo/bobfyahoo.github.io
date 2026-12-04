import {bootstrapApplication} from '@angular/platform-browser';

import { Component, signal } from '@angular/core';
import {
  form,
  FormField,
  schema,
  apply,
  applyWhenValue,
  applyEach,
  submit,
  required,
  min,
  pattern,
} from '@angular/forms/signals';

// 1. Discriminated union for payment details
type PaymentDetails =
  | { kind: 'card'; cardNumber: string; routingNumber?: never; accountNumber?: never }
  | { kind: 'bank'; routingNumber: string; accountNumber: string; cardNumber?: never };

interface LineItem {
  name: string;
  quantity: number;
}

interface InvoiceModel {
  payment: PaymentDetails;
  items: LineItem[];
}

// 2. Variant schemas
const cardPaymentSchema = schema<Extract<PaymentDetails, { kind: 'card' }>>((path) => {
  required(path.cardNumber, { message: 'Card number is required' });
  pattern(path.cardNumber, /^\d{16}$/, { message: 'Card number must be 16 digits' });
});

const bankPaymentSchema = schema<Extract<PaymentDetails, { kind: 'bank' }>>((path) => {
  required(path.routingNumber, { message: 'Routing number is required' });
  pattern(path.routingNumber, /^\d{9}$/, { message: 'Routing number must be 9 digits' });
  required(path.accountNumber, { message: 'Account number is required' });
});

// 3. Array item schema
const lineItemSchema = schema<LineItem>((path) => {
  required(path.name, { message: 'Item name is required' });
  min(path.quantity, 1, { message: 'Quantity must be at least 1' });
});

@Component({
  selector: 'app-root',
  imports: [FormField],
  template: `
    <form (submit)="onSubmit($event)">
      <!-- Discriminant selector -->
      <label>
        <input
          type="radio"
          name="kind"
          value="card"
          [checked]="invoiceForm.payment.kind().value() === 'card'"
          (change)="switchPaymentKind('card')"
        />
        Card
      </label>
      <label>
        <input
          type="radio"
          name="kind"
          value="bank"
          [checked]="invoiceForm.payment.kind().value() === 'bank'"
          (change)="switchPaymentKind('bank')"
        />
        Bank Transfer
      </label>

      <!-- Variant-specific fields -->
      @if (invoiceForm.payment.kind().value() === 'card') {
        @if (invoiceForm.payment.cardNumber; as cardNumberField) {
          <div>
            <input placeholder="16-digit card number" [formField]="cardNumberField" />
            @for (err of cardNumberField().errors(); track err.kind) {
              <p>{{ err.message }}</p>
            }
          </div>
        }
      } @else {
        <div>
          @if (invoiceForm.payment.routingNumber; as routingNumberField) {
            <input placeholder="9-digit routing number" [formField]="routingNumberField" />
            @for (err of routingNumberField().errors(); track err.kind) {
              <p>{{ err.message }}</p>
            }
          }

          @if (invoiceForm.payment.accountNumber; as accountNumberField) {
            <input placeholder="Account number" [formField]="accountNumberField" />
            @for (err of accountNumberField().errors(); track err.kind) {
              <p>{{ err.message }}</p>
            }
          }
        </div>
      }

      <hr />

      <!-- Dynamic items managed via model signal + applyEach() -->
      <h3>Line Items</h3>
      @for (itemField of invoiceForm.items; track $index) {
        <div>
          <input placeholder="Item name" [formField]="itemField.name" />
          @for (err of itemField.name().errors(); track err.kind) {
            <p>{{ err.message }}</p>
          }

          <input type="number" [formField]="itemField.quantity" />
          @for (err of itemField.quantity().errors(); track err.kind) {
            <p>{{ err.message }}</p>
          }

          <button type="button" (click)="removeItem($index)">Remove</button>
        </div>
      }

      <button type="button" (click)="addItem()">Add Item</button>
      <button type="submit">Submit Invoice</button>
    </form>
  `,
})
export class InvoiceFormComponent {
  model = signal<InvoiceModel>({
    payment: { kind: 'card', cardNumber: '' },
    items: [{ name: 'Consulting', quantity: 1 }],
  });

  invoiceForm = form(this.model, (path) => {
    // Type guard narrows `payment` to the active union branch
    applyWhenValue(
      path.payment,
      (p): p is Extract<PaymentDetails, { kind: 'card' }> => p.kind === 'card',
      (cardPath) => apply(cardPath, cardPaymentSchema)
    );

    applyWhenValue(
      path.payment,
      (p): p is Extract<PaymentDetails, { kind: 'bank' }> => p.kind === 'bank',
      (bankPath) => apply(bankPath, bankPaymentSchema)
    );

    // Automatically applies to every current and future element in `items`
    applyEach(path.items, lineItemSchema);
  });

  switchPaymentKind(kind: 'card' | 'bank'): void {
    this.model.update((current) => ({
      ...current,
      payment:
        kind === 'card'
          ? { kind: 'card', cardNumber: '' }
          : { kind: 'bank', routingNumber: '', accountNumber: '' },
    }));
  }

  addItem(): void {
    this.model.update((current) => {
      console.log('addItem', current);
      return {
          ...current,
          items: [...current.items, { name: '', quantity: 1 }],
       };
    });
  }

  removeItem(index: number): void {
    this.model.update((current) => ({
      ...current,
      items: current.items.filter((_, i) => i !== index),
    }));
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    await submit(this.invoiceForm, async (f) => {
      console.log('Submitting valid invoice:', f().value());
    });
  }
}
  bootstrapApplication(InvoiceFormComponent);
