"use client"

import { useState, useMemo, type ChangeEvent, type FormEvent } from 'react';
import {
  Utensils,
  MapPin,
  Users,
  Wallet,
  Search,
  Star,
  TrendingUp,
  BrainCircuit,
  ChefHat,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Flame,
  ArrowUpDown,
  SlidersHorizontal,
  Heart,
  Clock,
  CheckCircle2,
  AlertCircle,
  Code2,
  X,
  Tag,
  Percent,
  CreditCard,
  Copy,
  Check,
  Zap,
} from 'lucide-react';

// --- TYPES & INTERFACES ---

interface DealOffer {
  code: string;
  title: string;
  discountPercent: number;
  maxDiscountCap?: number;
  minGroupSize?: number;
  bankOrPartner: string;
  validDays: string;
}

interface Restaurant {
  id: string;
  name: string;
  area: string;
  cuisine: string;
  averageCostPerPerson: number;
  rating: number;
  popularity: number;
  prepTime: string;
  signatureDish: string;
  tags: string[];
  accentColor: string;
  deals: DealOffer[];
}

interface SearchFormData {
  totalBudget: number;
  numberOfPeople: number;
  area: string;
  cuisine: string;
  includeSlightlyOverBudget: boolean;
  dealsOnly: boolean;
}

interface RecommendationRequest extends SearchFormData {
  perPersonBudget: number;
  isValid: boolean;
}

interface DealEvaluation {
  bestDeal: DealOffer | null;
  effectiveCostPerPerson: number;
  effectiveTotalCost: number;
  totalSaved: number;
  dealSummary: string;
}

interface AIDetails {
  description: string;
  suggestions: string;
  dealAnalysis: string;
  budgetVerdict: 'under' | 'exact' | 'stretch';
  savingsOrOverrun: number;
  originalTotalCost: number;
  effectiveTotalCost: number;
  effectiveCostPerPerson: number;
  bestDeal: DealOffer | null;
  totalDealSavings: number;
}

interface RestaurantWithAI extends Restaurant {
  aiDetails: AIDetails;
  matchScore: number;
}

interface RestaurantAIService {
  generate(restaurant: Restaurant, request?: RecommendationRequest, dealEval?: DealEvaluation): string;
}

type SortOption = 'ai-score' | 'biggest-discount' | 'rating' | 'price-low';

// --- 1. DATA STORE (22-Restaurant Lahore Database incl. Valencia Town) ---

const mockRestaurants: Restaurant[] = [
  {
    id: '1',
    name: 'Desi Dera',
    area: 'Gulberg',
    cuisine: 'Pakistani',
    averageCostPerPerson: 950,
    rating: 4.2,
    popularity: 80,
    prepTime: '25-35 min',
    signatureDish: 'Mutton Handi & Roghni Naan',
    tags: ['Family Friendly', 'Desi BBQ', 'Late Night'],
    accentColor: 'from-emerald-500 to-teal-600',
    deals: [
      {
        code: 'DERA20',
        title: '20% Off Family Handi Platters',
        discountPercent: 20,
        maxDiscountCap: 1000,
        minGroupSize: 3,
        bankOrPartner: 'HBL Cards',
        validDays: 'Mon – Thu',
      },
    ],
  },
  {
    id: '2',
    name: 'Wok Star',
    area: 'DHA',
    cuisine: 'Chinese',
    averageCostPerPerson: 1300,
    rating: 4.5,
    popularity: 90,
    prepTime: '20-30 min',
    signatureDish: 'Dynamite Prawns & Kung Pao Chicken',
    tags: ['Trending', 'Dine-In', 'Generous Portions'],
    accentColor: 'from-rose-500 to-orange-500',
    deals: [
      {
        code: 'WOK25',
        title: 'Flat 25% Off Pan-Asian Bowls',
        discountPercent: 25,
        maxDiscountCap: 1500,
        bankOrPartner: 'Bank Alfalah Orbit',
        validDays: 'All Week',
      },
    ],
  },
  {
    id: '3',
    name: 'Burger Haven',
    area: 'Johar Town',
    cuisine: 'Fast Food',
    averageCostPerPerson: 750,
    rating: 4.0,
    popularity: 75,
    prepTime: '15-20 min',
    signatureDish: 'Double Smashed Oklahoma Melt',
    tags: ['Quick Bite', 'Student Favorite'],
    accentColor: 'from-amber-500 to-orange-600',
    deals: [
      {
        code: 'SMASH15',
        title: '15% Student & Lunch Combo Deal',
        discountPercent: 15,
        maxDiscountCap: 600,
        bankOrPartner: 'SadaPay / NayaPay',
        validDays: '12 PM – 5 PM',
      },
    ],
  },
  {
    id: '4',
    name: 'Spice Route',
    area: 'Gulberg',
    cuisine: 'Pakistani',
    averageCostPerPerson: 1650,
    rating: 4.7,
    popularity: 95,
    prepTime: '30-40 min',
    signatureDish: 'Smoked Dumpukht Platter',
    tags: ['Fine Dining', 'Top Rated', 'Ambiance'],
    accentColor: 'from-violet-600 to-indigo-600',
    deals: [
      {
        code: 'SPICE30',
        title: '30% Gold Card Dining Privilege',
        discountPercent: 30,
        maxDiscountCap: 2500,
        minGroupSize: 2,
        bankOrPartner: 'Standard Chartered',
        validDays: 'Fri – Sun',
      },
    ],
  },
  {
    id: '5',
    name: 'Dragon Palace',
    area: 'Johar Town',
    cuisine: 'Chinese',
    averageCostPerPerson: 950,
    rating: 3.8,
    popularity: 60,
    prepTime: '25-30 min',
    signatureDish: 'Szechuan Beef & Egg Fried Rice',
    tags: ['Value Bowls', 'Group Platters'],
    accentColor: 'from-red-500 to-rose-600',
    deals: [],
  },
  {
    id: '6',
    name: 'Crispy Bites',
    area: 'DHA',
    cuisine: 'Fast Food',
    averageCostPerPerson: 650,
    rating: 4.1,
    popularity: 80,
    prepTime: '12-18 min',
    signatureDish: 'Nashville Hot Zinger & Loaded Fries',
    tags: ['Budget King', 'Crispy', 'Fast'],
    accentColor: 'from-yellow-500 to-amber-600',
    deals: [
      {
        code: 'CRISP10',
        title: '10% Instant App Checkout Discount',
        discountPercent: 10,
        bankOrPartner: 'SmartBite Direct',
        validDays: 'Daily',
      },
    ],
  },
  {
    id: '7',
    name: 'Lahori Karahi',
    area: 'Gulberg',
    cuisine: 'Pakistani',
    averageCostPerPerson: 850,
    rating: 4.3,
    popularity: 88,
    prepTime: '25-35 min',
    signatureDish: 'Butt Special Desi Chicken Karahi',
    tags: ['Authentic', 'Open Air', 'Crowd Favorite'],
    accentColor: 'from-emerald-600 to-green-700',
    deals: [],
  },
  {
    id: '8',
    name: 'Noodle Bowl',
    area: 'DHA',
    cuisine: 'Chinese',
    averageCostPerPerson: 1150,
    rating: 4.4,
    popularity: 82,
    prepTime: '20-25 min',
    signatureDish: 'Chili Oil Ramen & Bao Buns',
    tags: ['Modern Asian', 'Cozy'],
    accentColor: 'from-cyan-600 to-blue-600',
    deals: [
      {
        code: 'RAMEN20',
        title: '20% Off Ramen & Dim Sum Nights',
        discountPercent: 20,
        maxDiscountCap: 1200,
        bankOrPartner: 'Meezan Visa',
        validDays: 'Tue & Wed',
      },
    ],
  },
  {
    id: '9',
    name: 'Haveli Grill & Co.',
    area: 'MM Alam',
    cuisine: 'Continental',
    averageCostPerPerson: 2100,
    rating: 4.8,
    popularity: 96,
    prepTime: '30-40 min',
    signatureDish: 'Tarragon Ribeye & Truffle Mash',
    tags: ['Premium', 'Date Night', 'Rooftop'],
    accentColor: 'from-slate-700 to-slate-900',
    deals: [
      {
        code: 'HAVELI35',
        title: '35% Platinum Steakhouse Offer',
        discountPercent: 35,
        maxDiscountCap: 3500,
        minGroupSize: 2,
        bankOrPartner: 'UBL Signature',
        validDays: 'All Week',
      },
    ],
  },
  {
    id: '10',
    name: 'Chai & Paratha Studio',
    area: 'Johar Town',
    cuisine: 'Pakistani',
    averageCostPerPerson: 450,
    rating: 4.4,
    popularity: 91,
    prepTime: '10-15 min',
    signatureDish: 'Cheese Malai Boti Paratha & Karak Chai',
    tags: ['Ultra Budget', 'Hangout Spot'],
    accentColor: 'from-teal-500 to-emerald-600',
    deals: [
      {
        code: 'CHAI15',
        title: '15% Off Midnight Paratha Runs',
        discountPercent: 15,
        bankOrPartner: 'JazzCash QR',
        validDays: '10 PM – 3 AM',
      },
    ],
  },
  {
    id: '11',
    name: 'Napoli Woodfire',
    area: 'MM Alam',
    cuisine: 'Italian',
    averageCostPerPerson: 1550,
    rating: 4.6,
    popularity: 89,
    prepTime: '20-25 min',
    signatureDish: 'Burrata Truffle Pizza & Alfredo Fettuccine',
    tags: ['Artisanal', 'Woodfired', 'Aesthetic'],
    accentColor: 'from-orange-500 to-red-600',
    deals: [
      {
        code: 'PIZZA25',
        title: '25% Off Woodfire Pizzas for Groups',
        discountPercent: 25,
        maxDiscountCap: 1800,
        minGroupSize: 3,
        bankOrPartner: 'MCB Lite / Cards',
        validDays: 'Mon – Fri',
      },
    ],
  },
  {
    id: '12',
    name: 'Kabul Tikka & Pulao',
    area: 'Model Town',
    cuisine: 'Pakistani',
    averageCostPerPerson: 780,
    rating: 4.5,
    popularity: 92,
    prepTime: '20-30 min',
    signatureDish: 'Afghani Lamb Tikka & Kabuli Pulao',
    tags: ['Hearty', 'No-Frills', 'Local Legend'],
    accentColor: 'from-amber-600 to-yellow-700',
    deals: [],
  },
  {
    id: '13',
    name: 'Oishii Sushi & Teppan',
    area: 'DHA',
    cuisine: 'Japanese',
    averageCostPerPerson: 2200,
    rating: 4.7,
    popularity: 87,
    prepTime: '25-35 min',
    signatureDish: 'Dragon Roll Platter & Chicken Katsu',
    tags: ['Sushi Bar', 'Live Grill', 'Modern'],
    accentColor: 'from-fuchsia-600 to-pink-600',
    deals: [
      {
        code: 'SUSHI30',
        title: '30% Off Sushi Platters',
        discountPercent: 30,
        maxDiscountCap: 2800,
        bankOrPartner: 'HBL Prestige',
        validDays: 'Wed – Sat',
      },
    ],
  },
  {
    id: '14',
    name: 'Tuscany Courtyard',
    area: 'MM Alam',
    cuisine: 'Italian',
    averageCostPerPerson: 1750,
    rating: 4.6,
    popularity: 93,
    prepTime: '25-35 min',
    signatureDish: 'Parmesan Crusted Chicken & Pesto Lasagna',
    tags: ['Iconic', 'Outdoor Patio', 'Business Lunch'],
    accentColor: 'from-emerald-600 to-teal-700',
    deals: [
      {
        code: 'TUSCANY20',
        title: '20% Off Executive Lunch & Dinner',
        discountPercent: 20,
        maxDiscountCap: 1600,
        bankOrPartner: 'Bank Alfalah',
        validDays: 'Mon – Thu',
      },
    ],
  },
  {
    id: '15',
    name: 'Model Town Shawarma & Grill',
    area: 'Model Town',
    cuisine: 'Fast Food',
    averageCostPerPerson: 520,
    rating: 4.2,
    popularity: 84,
    prepTime: '10-15 min',
    signatureDish: 'Lebanese Platter & Garlic Toum Wrap',
    tags: ['Street Gourmet', 'Fast', 'High Value'],
    accentColor: 'from-lime-600 to-emerald-600',
    deals: [
      {
        code: 'TOUM15',
        title: '15% Off Group Platter Orders',
        discountPercent: 15,
        minGroupSize: 2,
        bankOrPartner: 'Easypaisa',
        validDays: 'All Week',
      },
    ],
  },
  {
    id: '16',
    name: 'Kyoto Matcha & Bento',
    area: 'Gulberg',
    cuisine: 'Japanese',
    averageCostPerPerson: 1450,
    rating: 4.4,
    popularity: 79,
    prepTime: '20-25 min',
    signatureDish: 'Teriyaki Salmon Bento & Iced Matcha',
    tags: ['Minimalist', 'Healthy', 'Calm Vibe'],
    accentColor: 'from-green-600 to-emerald-800',
    deals: [
      {
        code: 'BENTO20',
        title: '20% Off Bento Boxes',
        discountPercent: 20,
        maxDiscountCap: 1100,
        bankOrPartner: 'Allied Bank',
        validDays: 'Daily',
      },
    ],
  },
  // --- VALENCIA TOWN RESTAURANTS ---
  {
    id: '17',
    name: 'Flavor Grill Restaurant',
    area: 'Valencia',
    cuisine: 'Pakistani',
    averageCostPerPerson: 1050,
    rating: 4.4,
    popularity: 89,
    prepTime: '25-35 min',
    signatureDish: 'Charcoal Malai Boti & Makhni Handi',
    tags: ['Block K Commercial', 'Smoky BBQ', 'Family Dine-In'],
    accentColor: 'from-orange-600 to-amber-600',
    deals: [
      {
        code: 'VALGRILL20',
        title: '20% Off Valencia BBQ & Handi Night',
        discountPercent: 20,
        maxDiscountCap: 1200,
        minGroupSize: 2,
        bankOrPartner: 'HBL Cards',
        validDays: 'Mon – Thu',
      },
    ],
  },
  {
    id: '18',
    name: 'Majnoon Lebanese Street Soul',
    area: 'Valencia',
    cuisine: 'Middle Eastern',
    averageCostPerPerson: 850,
    rating: 4.2,
    popularity: 92,
    prepTime: '15-20 min',
    signatureDish: 'Chargrilled Shish Tawook & Hummus Platter',
    tags: ['Block D Commercial', 'Late Night till 3 AM', 'Street Soul'],
    accentColor: 'from-rose-600 to-amber-500',
    deals: [
      {
        code: 'MAJNOON25',
        title: '25% Off Lebanese Sharing Platters',
        discountPercent: 25,
        maxDiscountCap: 1000,
        minGroupSize: 2,
        bankOrPartner: 'SadaPay / NayaPay',
        validDays: 'Sun – Thu',
      },
    ],
  },
  {
    id: '19',
    name: 'The Heritage Kitchen',
    area: 'Valencia',
    cuisine: 'Pakistani',
    averageCostPerPerson: 1150,
    rating: 4.5,
    popularity: 86,
    prepTime: '25-35 min',
    signatureDish: 'Traditional Lahori Hareesa & Mutton Kunna',
    tags: ['Block H1 Boulevard', 'Desi Comfort', 'Generous Portions'],
    accentColor: 'from-emerald-700 to-teal-600',
    deals: [
      {
        code: 'HERITAGE15',
        title: '15% Off Traditional Dastarkhwan',
        discountPercent: 15,
        maxDiscountCap: 900,
        bankOrPartner: 'Meezan Bank',
        validDays: 'All Week',
      },
    ],
  },
  {
    id: '20',
    name: 'M.A.D – Mighty & Delicious',
    area: 'Valencia',
    cuisine: 'Fast Food',
    averageCostPerPerson: 720,
    rating: 4.4,
    popularity: 85,
    prepTime: '15-20 min',
    signatureDish: 'Mighty Crunch Burger & Stuffed Crust Pizza',
    tags: ['Block H1', 'Burgers & Pizza', 'Student Favorite'],
    accentColor: 'from-red-600 to-orange-500',
    deals: [
      {
        code: 'MAD20',
        title: '20% Off Burger & Pizza Combos',
        discountPercent: 20,
        maxDiscountCap: 800,
        bankOrPartner: 'SmartBite Direct',
        validDays: 'Daily',
      },
    ],
  },
  {
    id: '21',
    name: 'Yang Ong Chinese & Thai',
    area: 'Valencia',
    cuisine: 'Chinese',
    averageCostPerPerson: 1100,
    rating: 4.3,
    popularity: 81,
    prepTime: '20-30 min',
    signatureDish: 'Thai Basil Chicken & Manchurian Bowl',
    tags: ['Block K1', 'Pan-Asian', 'Cozy'],
    accentColor: 'from-cyan-600 to-teal-600',
    deals: [
      {
        code: 'YANG25',
        title: '25% Off Chinese & Thai Wok Specials',
        discountPercent: 25,
        maxDiscountCap: 1300,
        bankOrPartner: 'Bank Alfalah',
        validDays: 'Mon – Fri',
      },
    ],
  },
  {
    id: '22',
    name: 'Stonefire Valencia',
    area: 'Valencia',
    cuisine: 'Italian',
    averageCostPerPerson: 1350,
    rating: 4.4,
    popularity: 84,
    prepTime: '20-25 min',
    signatureDish: 'Brick-Oven Pepperoni Pizza & Creamy Penne',
    tags: ['Sunrise Road P1', 'Woodfired', 'Aesthetic'],
    accentColor: 'from-amber-600 to-red-600',
    deals: [
      {
        code: 'STONE30',
        title: '30% Off Brick-Oven Pizzas for Groups',
        discountPercent: 30,
        maxDiscountCap: 1600,
        minGroupSize: 3,
        bankOrPartner: 'UBL Cards',
        validDays: 'Tue – Thu',
      },
    ],
  },
];

// --- PATTERN 1: GENERAL HIERARCHY (Polymorphic AI Engines) ---

class SmartDescriptionEngine implements RestaurantAIService {
  generate(restaurant: Restaurant): string {
    return `${restaurant.name} in ${restaurant.area} is a ${restaurant.rating.toFixed(1)}★ ${
      restaurant.cuisine
    } favorite (${restaurant.popularity}% local demand), celebrated for its ${restaurant.signatureDish}.`;
  }
}

class MenuSuggestionEngine implements RestaurantAIService {
  generate(restaurant: Restaurant, request?: RecommendationRequest, dealEval?: DealEvaluation): string {
    if (!request) return `Order the house specialty: ${restaurant.signatureDish}.`;

    const effectivePerPerson = dealEval ? dealEval.effectiveCostPerPerson : restaurant.averageCostPerPerson;
    const diff = request.perPersonBudget - effectivePerPerson;

    if (diff >= 250) {
      return `With Rs. ${Math.round(diff)}/person headroom${
        dealEval?.bestDeal ? ' after deal savings' : ''
      }, pair ${restaurant.signatureDish} with appetizers and craft drinks for ${request.numberOfPeople}.`;
    } else if (diff >= 0) {
      return `Hits your Rs. ${Math.round(request.perPersonBudget)}/person budget target cleanly. Order ${
        restaurant.signatureDish
      } with shared sides for optimal value.`;
    } else {
      return `Stretches budget by Rs. ${Math.abs(Math.round(diff))}/person — share family portions of ${
        restaurant.signatureDish
      } across ${request.numberOfPeople} guests to stay under Rs. ${request.totalBudget.toLocaleString()}.`;
    }
  }
}

class DealHunterEngine implements RestaurantAIService {
  evaluateBestDeal(restaurant: Restaurant, numberOfPeople: number): DealEvaluation {
    const originalTotalCost = restaurant.averageCostPerPerson * numberOfPeople;

    const eligibleDeals = restaurant.deals.filter(
      (d) => !d.minGroupSize || numberOfPeople >= d.minGroupSize
    );

    if (eligibleDeals.length === 0) {
      const firstDeal = restaurant.deals[0];
      const ineligibleNote =
        firstDeal?.minGroupSize
          ? `Deal (${firstDeal.code}) requires at least ${firstDeal.minGroupSize} guests.`
          : 'No active promo codes — already competitively priced at base menu rates.';

      return {
        bestDeal: null,
        effectiveCostPerPerson: restaurant.averageCostPerPerson,
        effectiveTotalCost: originalTotalCost,
        totalSaved: 0,
        dealSummary: ineligibleNote,
      };
    }

    let bestDeal: DealOffer | null = null;
    let maxSavings = 0;

    for (const deal of eligibleDeals) {
      const rawDiscount = (originalTotalCost * deal.discountPercent) / 100;
      const cappedDiscount = deal.maxDiscountCap ? Math.min(rawDiscount, deal.maxDiscountCap) : rawDiscount;

      if (cappedDiscount > maxSavings) {
        maxSavings = cappedDiscount;
        bestDeal = deal;
      }
    }

    const effectiveTotalCost = Math.max(0, Math.round(originalTotalCost - maxSavings));
    const effectiveCostPerPerson = Math.round(effectiveTotalCost / Math.max(1, numberOfPeople));

    return {
      bestDeal,
      effectiveCostPerPerson,
      effectiveTotalCost,
      totalSaved: Math.round(maxSavings),
      dealSummary: bestDeal
        ? `Deal Hunter applied code "${bestDeal.code}" (${bestDeal.discountPercent}% off via ${
            bestDeal.bankOrPartner
          }), cutting Rs. ${Math.round(maxSavings).toLocaleString()} off your group bill!`
        : 'No applicable discounts found.',
    };
  }

  generate(restaurant: Restaurant, request?: RecommendationRequest, dealEval?: DealEvaluation): string {
    if (dealEval) return dealEval.dealSummary;
    const count = request?.numberOfPeople ?? 2;
    return this.evaluateBestDeal(restaurant, count).dealSummary;
  }
}

// --- PATTERN 2: DELEGATION ---

class RankingService {
  calculateScore(restaurant: Restaurant, effectivePerPerson: number, perPersonBudget?: number, savedAmount = 0): number {
    const popularityScore = Math.min(restaurant.popularity, 100) / 100.0;
    const baseScore = (restaurant.rating / 5.0) * 0.72 + popularityScore * 0.23;

    const dealBonus = savedAmount > 0 ? Math.min(0.05, (savedAmount / 2500) * 0.05) : 0;

    if (!perPersonBudget) return Math.min(0.999, baseScore + dealBonus);

    const ratio = effectivePerPerson / perPersonBudget;
    const budgetFactor = ratio <= 1 ? 1.04 - ratio * 0.04 : 0.88;
    return Math.min(0.999, (baseScore + dealBonus) * budgetFactor);
  }
}

class RecommendationService {
  private rankingService: RankingService;
  private dealHunter: DealHunterEngine;

  constructor(rankingService: RankingService, dealHunter: DealHunterEngine) {
    this.rankingService = rankingService;
    this.dealHunter = dealHunter;
  }

  generateRecommendations(
    request: RecommendationRequest,
    data: Restaurant[]
  ): { restaurant: Restaurant; dealEval: DealEvaluation; matchScore: number }[] {
    if (!request || !request.isValid) {
      throw new Error('Invalid request');
    }

    const maxAllowedCost = request.includeSlightlyOverBudget
      ? request.perPersonBudget * 1.15
      : request.perPersonBudget;

    const evaluated = data
      .map((restaurant) => {
        const dealEval = this.dealHunter.evaluateBestDeal(restaurant, request.numberOfPeople);
        const matchScore = this.rankingService.calculateScore(
          restaurant,
          dealEval.effectiveCostPerPerson,
          request.perPersonBudget,
          dealEval.totalSaved
        );
        return { restaurant, dealEval, matchScore };
      })
      .filter(({ restaurant, dealEval }) => {
        const matchArea = request.area === 'Any' || restaurant.area.toLowerCase() === request.area.toLowerCase();
        const matchCuisine =
          request.cuisine === 'Any' || restaurant.cuisine.toLowerCase() === request.cuisine.toLowerCase();
        const matchBudget = dealEval.effectiveCostPerPerson <= maxAllowedCost;
        const matchDealFilter = !request.dealsOnly || dealEval.bestDeal !== null;

        return matchArea && matchCuisine && matchBudget && matchDealFilter;
      });

    return evaluated.sort((a, b) => b.matchScore - a.matchScore);
  }
}

class AIServiceCoordinator {
  private descEngine: SmartDescriptionEngine;
  private menuEngine: MenuSuggestionEngine;
  private dealHunter: DealHunterEngine;

  constructor(dealHunter: DealHunterEngine) {
    this.descEngine = new SmartDescriptionEngine();
    this.menuEngine = new MenuSuggestionEngine();
    this.dealHunter = dealHunter;
  }

  generateCombinedContent(
    restaurant: Restaurant,
    request: RecommendationRequest,
    dealEval: DealEvaluation
  ): AIDetails {
    const diff = request.perPersonBudget - dealEval.effectiveCostPerPerson;
    let budgetVerdict: AIDetails['budgetVerdict'] = 'under';
    if (diff < 0) budgetVerdict = 'stretch';
    else if (diff < 80) budgetVerdict = 'exact';

    return {
      description: this.descEngine.generate(restaurant),
      suggestions: this.menuEngine.generate(restaurant, request, dealEval),
      dealAnalysis: this.dealHunter.generate(restaurant, request, dealEval),
      budgetVerdict,
      savingsOrOverrun: Math.round(diff),
      originalTotalCost: restaurant.averageCostPerPerson * request.numberOfPeople,
      effectiveTotalCost: dealEval.effectiveTotalCost,
      effectiveCostPerPerson: dealEval.effectiveCostPerPerson,
      bestDeal: dealEval.bestDeal,
      totalDealSavings: dealEval.totalSaved,
    };
  }
}

class APIController {
  private recommendationService: RecommendationService;
  private aiCoordinator: AIServiceCoordinator;

  constructor() {
    const rankingService = new RankingService();
    const dealHunter = new DealHunterEngine();
    this.recommendationService = new RecommendationService(rankingService, dealHunter);
    this.aiCoordinator = new AIServiceCoordinator(dealHunter);
  }

  getRecommendations(request: RecommendationRequest): RestaurantWithAI[] {
    const matches = this.recommendationService.generateRecommendations(request, mockRestaurants);
    return matches.map(({ restaurant, dealEval, matchScore }) => ({
      ...restaurant,
      matchScore,
      aiDetails: this.aiCoordinator.generateCombinedContent(restaurant, request, dealEval),
    }));
  }
}

const apiController = new APIController();

// --- QUICK PRESETS ---

const QUICK_PRESETS: { label: string; badge?: string; config: SearchFormData }[] = [
  {
    label: 'Valencia Town Night (Rs. 3,000 / 3)',
    badge: 'NEW',
    config: {
      totalBudget: 3000,
      numberOfPeople: 3,
      area: 'Valencia',
      cuisine: 'Any',
      includeSlightlyOverBudget: false,
      dealsOnly: false,
    },
  },
  {
    label: 'Deal Hunter Mode (Rs. 4,500 / 3)',
    badge: '30% OFF',
    config: {
      totalBudget: 4500,
      numberOfPeople: 3,
      area: 'Any',
      cuisine: 'Any',
      includeSlightlyOverBudget: false,
      dealsOnly: true,
    },
  },
  {
    label: 'MM Alam Date Night (Rs. 3,200 / 2)',
    badge: 'VIP',
    config: {
      totalBudget: 3200,
      numberOfPeople: 2,
      area: 'MM Alam',
      cuisine: 'Any',
      includeSlightlyOverBudget: true,
      dealsOnly: true,
    },
  },
];

// --- MAIN COMPONENT ---

export default function SmartBiteApp() {
  const [formData, setFormData] = useState<SearchFormData>({
    totalBudget: 3500,
    numberOfPeople: 3,
    area: 'Valencia',
    cuisine: 'Any',
    includeSlightlyOverBudget: true,
    dealsOnly: false,
  });

  const [results, setResults] = useState<RestaurantWithAI[]>([]);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('ai-score');
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);
  const [showArchitectureModal, setShowArchitectureModal] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const perPersonBudget = Math.floor(formData.totalBudget / Math.max(1, formData.numberOfPeople));

  const runSearch = (dataToSearch: SearchFormData) => {
    setIsSearching(true);
    setShowSavedOnly(false);

    setTimeout(() => {
      const exactPerPerson = dataToSearch.totalBudget / Math.max(1, dataToSearch.numberOfPeople);
      const request: RecommendationRequest = {
        ...dataToSearch,
        perPersonBudget: exactPerPerson,
        isValid: dataToSearch.totalBudget > 0 && dataToSearch.numberOfPeople > 0,
      };

      try {
        const recommendations = apiController.getRecommendations(request);
        setResults(recommendations);
      } catch (error) {
        console.error('Error generating recommendations:', error);
        setResults([]);
      }

      setHasSearched(true);
      setIsSearching(false);
    }, 350);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox'
          ? checked
          : name === 'totalBudget' || name === 'numberOfPeople'
          ? Number(value)
          : value,
    }));
  };

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    runSearch(formData);
  };

  const applyPreset = (preset: SearchFormData) => {
    setFormData(preset);
    runSearch(preset);
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const displayedResults = useMemo(() => {
    const base = showSavedOnly ? results.filter((r) => savedIds.includes(r.id)) : results;
    return [...base].sort((a, b) => {
      if (sortBy === 'biggest-discount') return b.aiDetails.totalDealSavings - a.aiDetails.totalDealSavings;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price-low') return a.aiDetails.effectiveCostPerPerson - b.aiDetails.effectiveCostPerPerson;
      return b.matchScore - a.matchScore;
    });
  }, [results, sortBy, showSavedOnly, savedIds]);

  const totalPotentialSavings = useMemo(
    () => displayedResults.reduce((acc, r) => acc + r.aiDetails.totalDealSavings, 0),
    [displayedResults]
  );

  const activeDealsCount = useMemo(
    () => displayedResults.filter((r) => r.aiDetails.bestDeal !== null).length,
    [displayedResults]
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-emerald-200 relative overflow-x-hidden">
      {/* Subtle Ambient Background Mesh */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-emerald-200/30 blur-3xl" />
        <div className="absolute top-24 right-0 w-[28rem] h-[28rem] rounded-full bg-teal-100/40 blur-3xl" />
      </div>

      {/* Sleek Floating Glass Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-950 flex items-center justify-center text-emerald-400 shadow-sm ring-1 ring-slate-900/10">
              <ChefHat className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg font-extrabold tracking-tight text-slate-950">SmartBite</h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
                <Zap className="w-3 h-3 fill-emerald-600" /> Deal Hunter AI
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {savedIds.length > 0 && hasSearched && (
              <button
                onClick={() => setShowSavedOnly(!showSavedOnly)}
                className={`text-xs font-semibold px-3.5 py-1.5 rounded-full border transition-all flex items-center gap-1.5 cursor-pointer ${
                  showSavedOnly
                    ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${showSavedOnly ? 'fill-white' : 'text-rose-500'}`} />
                Saved ({savedIds.length})
              </button>
            )}

            <button
              onClick={() => setShowArchitectureModal(true)}
              className="text-xs font-semibold text-slate-600 hover:text-slate-950 bg-white hover:bg-slate-50 border border-slate-200/90 px-3.5 py-1.5 rounded-full flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Patterns</span>
            </button>
          </div>
        </div>
      </header>

      {/* Quick Scenario Pills */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 mr-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Instant Presets
          </span>
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset.config)}
              className="group text-xs font-medium bg-white/90 hover:bg-slate-900 text-slate-700 hover:text-white border border-slate-200/90 hover:border-slate-900 px-3.5 py-1.5 rounded-full shadow-2xs transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>{preset.label}</span>
              {preset.badge && (
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-700 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                  {preset.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Layout */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Sidebar: Sleek Control Panel */}
        <div className="lg:col-span-4 lg:sticky lg:top-22">
          <div className="bg-white/95 backdrop-blur-sm p-6 rounded-3xl shadow-sm border border-slate-200/80">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
                Search Parameters
              </h2>
              <span className="text-[11px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                {mockRestaurants.length} Spots Indexed
              </span>
            </div>

            <form onSubmit={handleSearch} className="space-y-4">
              {/* Total Budget */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-semibold text-slate-500">Group Budget</label>
                  <span className="text-xs font-extrabold text-slate-900">
                    Rs. {formData.totalBudget.toLocaleString()}
                  </span>
                </div>
                <div className="relative">
                  <Wallet className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="number"
                    name="totalBudget"
                    value={formData.totalBudget}
                    onChange={handleInputChange}
                    min={200}
                    step={100}
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200/90 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm font-semibold transition-all outline-none"
                    required
                  />
                </div>
                <input
                  type="range"
                  name="totalBudget"
                  min={500}
                  max={15000}
                  step={250}
                  value={Math.min(15000, formData.totalBudget)}
                  onChange={handleInputChange}
                  className="w-full mt-2.5 accent-slate-900 cursor-pointer h-1 bg-slate-200 rounded-lg"
                />
              </div>

              {/* Group Size */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Guests</label>
                <div className="grid grid-cols-5 gap-1.5 mb-2">
                  {[1, 2, 4, 6, 8].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, numberOfPeople: count }))}
                      className={`py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                        formData.numberOfPeople === count
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Users className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="number"
                    name="numberOfPeople"
                    value={formData.numberOfPeople}
                    onChange={handleInputChange}
                    min={1}
                    max={50}
                    className="block w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200/90 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm font-semibold transition-all outline-none"
                    required
                  />
                </div>
              </div>

              {/* Area & Cuisine */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Neighborhood</label>
                  <div className="relative">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      name="area"
                      value={formData.area}
                      onChange={handleInputChange}
                      className="block w-full pl-8 pr-2 py-2.5 bg-slate-50 border border-slate-200/90 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs font-semibold transition-all outline-none appearance-none cursor-pointer"
                    >
                      <option value="Any">All Areas</option>
                      <option value="Valencia">Valencia Town</option>
                      <option value="Gulberg">Gulberg</option>
                      <option value="DHA">DHA</option>
                      <option value="Johar Town">Johar Town</option>
                      <option value="MM Alam">MM Alam</option>
                      <option value="Model Town">Model Town</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Cuisine</label>
                  <div className="relative">
                    <Utensils className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      name="cuisine"
                      value={formData.cuisine}
                      onChange={handleInputChange}
                      className="block w-full pl-8 pr-2 py-2.5 bg-slate-50 border border-slate-200/90 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs font-semibold transition-all outline-none appearance-none cursor-pointer"
                    >
                      <option value="Any">All Cuisines</option>
                      <option value="Pakistani">Pakistani</option>
                      <option value="Fast Food">Fast Food</option>
                      <option value="Middle Eastern">Middle Eastern</option>
                      <option value="Chinese">Chinese</option>
                      <option value="Italian">Italian</option>
                      <option value="Continental">Continental</option>
                      <option value="Japanese">Japanese</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-2 pt-1">
                <label className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/70 cursor-pointer hover:bg-emerald-50 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <Tag className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="text-xs font-bold text-emerald-950 block">Active Deals Only</span>
                      <span className="text-[11px] text-emerald-700">Filter to spots with bank/app promos</span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    name="dealsOnly"
                    checked={formData.dealsOnly}
                    onChange={handleInputChange}
                    className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80 cursor-pointer hover:bg-slate-100/70 transition-colors">
                  <div>
                    <span className="text-xs font-semibold text-slate-700 block">Flexible Stretch (+15%)</span>
                    <span className="text-[11px] text-slate-500">Include near-budget shareable menus</span>
                  </div>
                  <input
                    type="checkbox"
                    name="includeSlightlyOverBudget"
                    checked={formData.includeSlightlyOverBudget}
                    onChange={handleInputChange}
                    className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                  />
                </label>
              </div>

              {/* Sleek Dark Per-Person Summary Card */}
              <div className="bg-slate-950 p-4 rounded-2xl text-white flex items-center justify-between shadow-sm">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold block">
                    Per-Person Target
                  </span>
                  <span className="text-xs text-slate-300">
                    {formData.numberOfPeople} {formData.numberOfPeople === 1 ? 'guest' : 'guests'} • Deal Hunter Active
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-extrabold tracking-tight text-emerald-400">
                    Rs. {perPersonBudget.toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSearching}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 px-4 rounded-xl font-bold text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-600 disabled:opacity-70 transition-all flex items-center justify-center gap-2 shadow-sm shadow-emerald-600/20 cursor-pointer"
              >
                {isSearching ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Hunting Best Deals...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Run SmartBite &amp; Deal Hunter
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Results Feed */}
        <div className="lg:col-span-8">
          {!hasSearched && !isSearching ? (
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs min-h-[500px] flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-2xl bg-slate-950 text-emerald-400 flex items-center justify-center mb-5 shadow-md">
                <Tag className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 mb-2 tracking-tight">
                Smart Dining + Automated Deal Hunter
              </h3>
              <p className="max-w-md text-sm text-slate-500 leading-relaxed mb-6">
                We automatically scan bank card privileges, group discounts, and promo codes across 22 Lahore
                restaurants—including Valencia Town, Gulberg, DHA, and MM Alam.
              </p>
              <button
                onClick={() => runSearch(formData)}
                className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold px-6 py-3 rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
              >
                <Zap className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                Scan Restaurants &amp; Deals
              </button>
            </div>
          ) : isSearching ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-white p-6 rounded-3xl border border-slate-200/70 shadow-xs animate-pulse space-y-4"
                >
                  <div className="flex justify-between">
                    <div className="space-y-2 w-1/2">
                      <div className="h-6 bg-slate-200 rounded-lg w-3/4"></div>
                      <div className="h-4 bg-slate-100 rounded-lg w-1/2"></div>
                    </div>
                    <div className="h-12 w-28 bg-slate-100 rounded-xl"></div>
                  </div>
                  <div className="h-11 bg-slate-50 rounded-xl w-full"></div>
                </div>
              ))}
            </div>
          ) : displayedResults.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-50 border border-amber-100 mb-4">
                <Search className="w-7 h-7 text-amber-600" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 mb-1">
                {showSavedOnly ? 'No saved restaurants in this search' : 'No matching spots found'}
              </h3>
              <p className="text-slate-500 text-sm max-w-md mx-auto mb-5">
                {showSavedOnly
                  ? 'Disable the Saved filter in the header to view all results.'
                  : 'Try raising your budget, turning off "Active Deals Only", or selecting "All Areas".'}
              </p>
              {showSavedOnly && (
                <button
                  onClick={() => setShowSavedOnly(false)}
                  className="text-xs font-bold bg-slate-900 text-white px-4 py-2 rounded-xl cursor-pointer"
                >
                  Show All Results
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Deal Hunter Summary Banner */}
              {activeDealsCount > 0 && (
                <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 text-white p-4 rounded-2xl border border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                      <Percent className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold tracking-tight flex items-center gap-2">
                        Deal Hunter Found {activeDealsCount} Active {activeDealsCount === 1 ? 'Offer' : 'Offers'}
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Combined savings pool of{' '}
                        <strong className="text-emerald-400">Rs. {totalPotentialSavings.toLocaleString()}</strong> across
                        matching restaurants
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSortBy('biggest-discount')}
                    className="text-[11px] font-bold bg-white/10 hover:bg-white/20 text-emerald-300 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    Sort by Max Savings
                  </button>
                </div>
              )}

              {/* Results Toolbar */}
              <div className="bg-white/90 backdrop-blur-sm px-4 py-3 rounded-2xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    {displayedResults.length} {displayedResults.length === 1 ? 'Match' : 'Matches'}
                  </h3>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs text-slate-500">
                    Post-deal cap Rs. {Math.round(perPersonBudget * (formData.includeSlightlyOverBudget ? 1.15 : 1))}
                    /person
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200/70 px-3 py-1.5 rounded-lg outline-none cursor-pointer transition-colors"
                  >
                    <option value="ai-score">Sort: AI Match Score</option>
                    <option value="biggest-discount">Sort: Biggest Deal Savings</option>
                    <option value="price-low">Sort: Lowest Post-Deal Cost</option>
                    <option value="rating">Sort: Highest Rated</option>
                  </select>
                </div>
              </div>

              {/* Cards List */}
              {displayedResults.map((restaurant, index) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  rank={index + 1}
                  numberOfPeople={formData.numberOfPeople}
                  isSaved={savedIds.includes(restaurant.id)}
                  onToggleSave={() => toggleSave(restaurant.id)}
                  copiedCode={copiedCode}
                  onCopyCode={handleCopyCode}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Architecture Modal */}
      {showArchitectureModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-950 text-slate-200 max-w-lg w-full rounded-3xl p-6 border border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <BrainCircuit className="w-5 h-5" />
                Software Design Patterns
              </div>
              <button
                onClick={() => setShowArchitectureModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-900 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-slate-300">
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <h4 className="text-white font-bold text-sm mb-1">1. Delegation Pattern</h4>
                <p>
                  <code className="text-emerald-400">APIController</code> delegates filtering to{' '}
                  <code className="text-emerald-400">RecommendationService</code>, which delegates deal evaluation to{' '}
                  <code className="text-emerald-400">DealHunterEngine</code> and weighted scoring to{' '}
                  <code className="text-emerald-400">RankingService</code>.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <h4 className="text-white font-bold text-sm mb-1">2. General Hierarchy Pattern</h4>
                <p>
                  <code className="text-emerald-400">AIServiceCoordinator</code> coordinates three polymorphic engines
                  implementing <code className="text-emerald-400">RestaurantAIService</code>:{' '}
                  <code className="text-emerald-400">SmartDescriptionEngine</code>,{' '}
                  <code className="text-emerald-400">MenuSuggestionEngine</code>, and{' '}
                  <code className="text-emerald-400">DealHunterEngine</code>.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- SUB-COMPONENTS ---

interface RestaurantCardProps {
  restaurant: RestaurantWithAI;
  rank: number;
  numberOfPeople: number;
  isSaved: boolean;
  onToggleSave: () => void;
  copiedCode: string | null;
  onCopyCode: (code: string) => void;
}

function RestaurantCard({
  restaurant,
  rank,
  numberOfPeople,
  isSaved,
  onToggleSave,
  copiedCode,
  onCopyCode,
}: RestaurantCardProps) {
  const [isExpanded, setIsExpanded] = useState<boolean>(rank === 1);
  const { aiDetails } = restaurant;
  const hasDiscount = aiDetails.bestDeal !== null && aiDetails.totalDealSavings > 0;

  return (
    <div
      className={`bg-white rounded-3xl border transition-all duration-200 overflow-hidden ${
        rank === 1
          ? 'border-emerald-300/90 ring-4 ring-emerald-500/5 shadow-md'
          : 'border-slate-200/80 shadow-2xs hover:shadow-md hover:border-slate-300/80'
      }`}
    >
      {/* Top Accent Bar */}
      <div className={`h-1 w-full bg-gradient-to-r ${restaurant.accentColor}`} />

      {/* Top Banner for #1 Match */}
      {rank === 1 && (
        <div className="bg-emerald-50/70 px-5 py-2 text-xs font-bold text-emerald-900 flex items-center justify-between border-b border-emerald-100/80">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
            #1 Top AI Recommendation
          </span>
          <span className="font-mono text-[11px] bg-white px-2.5 py-0.5 rounded-full text-emerald-700 border border-emerald-200/80">
            {(restaurant.matchScore * 100).toFixed(0)}% Match
          </span>
        </div>
      )}

      <div className="p-5 sm:p-6">
        <div className="flex justify-between items-start gap-4">
          <div className="space-y-2">
            {/* Title & Rank */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <span
                className={`flex items-center justify-center font-extrabold rounded-lg w-6 h-6 text-xs ${
                  rank === 1 ? 'bg-slate-950 text-emerald-400' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {rank}
              </span>
              <h4 className="text-lg sm:text-xl font-extrabold text-slate-950 tracking-tight">{restaurant.name}</h4>
              <button
                onClick={onToggleSave}
                aria-label="Save restaurant"
                className="p-1.5 rounded-full hover:bg-rose-50 text-slate-300 hover:text-rose-500 transition-colors cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            </div>

            {/* Metadata Row */}
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {restaurant.area}
              </span>
              <span className="flex items-center gap-1">
                <Utensils className="w-3.5 h-3.5 text-slate-400" />
                {restaurant.cuisine}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {restaurant.prepTime}
              </span>
              <span className="flex items-center gap-1 text-orange-600 font-semibold">
                <Flame className="w-3.5 h-3.5" />
                {restaurant.popularity}%
              </span>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {restaurant.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-slate-100/90 text-slate-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Right Pricing & Rating Column */}
          <div className="text-right shrink-0 flex flex-col items-end">
            <div className="flex items-center gap-1 bg-amber-50 border border-amber-200/70 text-amber-800 px-2.5 py-0.5 rounded-lg font-extrabold text-xs">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              {restaurant.rating.toFixed(1)}
            </div>

            <div className="mt-2.5">
              {hasDiscount ? (
                <div>
                  <div className="text-[11px] text-slate-400 line-through font-medium">
                    Rs. {restaurant.averageCostPerPerson.toLocaleString()}/pp
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-emerald-700">
                    Rs. {aiDetails.effectiveCostPerPerson.toLocaleString()}
                    <span className="text-xs text-slate-400 font-normal"> /pp</span>
                  </div>
                </div>
              ) : (
                <div className="text-base sm:text-lg font-extrabold text-slate-950">
                  Rs. {restaurant.averageCostPerPerson.toLocaleString()}
                  <span className="text-xs text-slate-400 font-normal"> /pp</span>
                </div>
              )}

              <div className="text-[11px] text-slate-500 mt-0.5">
                Group ({numberOfPeople}):{' '}
                <strong className="text-slate-800">Rs. {aiDetails.effectiveTotalCost.toLocaleString()}</strong>
              </div>
            </div>

            {/* Budget Status Pill */}
            <div className="mt-2">
              {aiDetails.budgetVerdict === 'stretch' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200/80">
                  <AlertCircle className="w-3 h-3" />
                  +Rs. {Math.abs(aiDetails.savingsOrOverrun)} over/pp
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                  <CheckCircle2 className="w-3 h-3" />
                  {aiDetails.savingsOrOverrun > 0 ? `Rs. ${aiDetails.savingsOrOverrun} under/pp` : 'Exact Fit'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Deal Hunter Coupon Strip */}
        {aiDetails.bestDeal && (
          <div className="mt-4 p-3 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50/70 to-emerald-50/40 border border-dashed border-emerald-300 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-extrabold text-emerald-950">{aiDetails.bestDeal.title}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                    Save Rs. {aiDetails.totalDealSavings.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-emerald-800 mt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <CreditCard className="w-3 h-3" />
                    {aiDetails.bestDeal.bankOrPartner}
                  </span>
                  <span>•</span>
                  <span>{aiDetails.bestDeal.validDays}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onCopyCode(aiDetails.bestDeal!.code)}
              className="flex items-center gap-1.5 bg-white hover:bg-emerald-950 text-emerald-900 hover:text-white border border-emerald-300 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all shadow-2xs cursor-pointer"
            >
              {copiedCode === aiDetails.bestDeal.code ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  COPIED
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  {aiDetails.bestDeal.code}
                </>
              )}
            </button>
          </div>
        )}

        {/* Toggle Drawer Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={`mt-4 w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all border cursor-pointer ${
            isExpanded
              ? 'bg-slate-900 border-slate-900 text-white'
              : 'bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-700'
          }`}
        >
          <BrainCircuit className={`w-4 h-4 ${isExpanded ? 'text-emerald-400' : 'text-slate-400'}`} />
          {isExpanded ? 'Hide AI & Deal Breakdown' : 'Inspect AI & Deal Breakdown'}
          {isExpanded ? <ChevronUp className="w-4 h-4 opacity-70" /> : <ChevronDown className="w-4 h-4 opacity-60" />}
        </button>

        {/* AI Insights Drawer */}
        {isExpanded && (
          <div className="mt-3 p-4 bg-slate-50/90 rounded-2xl border border-slate-200/80 space-y-3.5">
            <div className="flex gap-3">
              <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <h5 className="text-[10px] font-extrabold text-emerald-900 uppercase tracking-wider mb-0.5">
                  Deal Hunter Engine
                </h5>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{aiDetails.dealAnalysis}</p>
              </div>
            </div>

            <div className="flex gap-3 border-t border-slate-200/70 pt-3">
              <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                <Utensils className="w-4 h-4" />
              </div>
              <div>
                <h5 className="text-[10px] font-extrabold text-amber-900 uppercase tracking-wider mb-0.5">
                  Menu Suggestion Engine
                </h5>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{aiDetails.suggestions}</p>
              </div>
            </div>

            <div className="flex gap-3 border-t border-slate-200/70 pt-3">
              <div className="w-7 h-7 rounded-lg bg-slate-200/80 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                <BrainCircuit className="w-4 h-4" />
              </div>
              <div>
                <h5 className="text-[10px] font-extrabold text-slate-800 uppercase tracking-wider mb-0.5">
                  Smart Description Engine
                </h5>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{aiDetails.description}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
                Composite Score: <strong className="font-mono text-slate-800">{restaurant.matchScore.toFixed(3)}</strong>
              </span>
              <span>Signature: {restaurant.signatureDish}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}