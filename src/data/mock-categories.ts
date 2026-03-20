import { Category } from '@/types';

export const mockCategories: Category[] = [
    {
        id: 'cat-1',
        name: 'Electronics',
        slug: 'electronics',
        description: 'Cutting-edge tech and audio gear built for those who demand precision.',
        icon: '⚡',
        productCount: 4,
        image: 'https://picsum.photos/seed/electronics/600/400',
    },
    {
        id: 'cat-2',
        name: 'Clothing',
        slug: 'clothing',
        description: 'Timeless wardrobe essentials crafted from premium materials.',
        icon: '🧥',
        productCount: 3,
        image: 'https://picsum.photos/seed/clothing/600/400',
    },
    {
        id: 'cat-3',
        name: 'Accessories',
        slug: 'accessories',
        description: 'Statement pieces and everyday carry, built to last.',
        icon: '💼',
        productCount: 2,
        image: 'https://picsum.photos/seed/accessories/600/400',
    },
    {
        id: 'cat-4',
        name: 'Home',
        slug: 'home',
        description: 'Architectural objects and functional art for considered living spaces.',
        icon: '🏠',
        productCount: 3,
        image: 'https://picsum.photos/seed/home/600/400',
    },
];
