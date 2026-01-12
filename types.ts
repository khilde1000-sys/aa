
export enum Category {
  MAIN = 'وجبات رئيسية',
  APPETIZER = 'مقبلات',
  DESSERT = 'حلويات',
  DRINK = 'مشروبات',
  ALL = 'الكل'
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
  category: Category;
  imageUrl: string;
  createdAt: number;
}
