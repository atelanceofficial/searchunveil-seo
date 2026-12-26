import { describe, expect, it } from 'vitest';
import { isQuestion } from './questions.ts';

describe('isQuestion', () => {
  it.each([
    'how to clean hiking boots',
    'What size tent do I need',
    'can dogs eat grapes',
    'is beyoncé married now',
    'is it safe to drink rain water',
    'kahve nasıl yapılır',
    'V60 NEDİR',
    'filtre kahve zararlı mı',
    'kahve bayatlar mı',
    'su içilir mi',
    'euro kaç tl',
    'bayram ne zaman',
    'wie lange kaffee ziehen lassen',
    'welche Wanderschuhe für Anfänger',
    'cómo hacer café',
    'qué es el matcha',
    'por qué se corta la leche',
    'comment faire un café',
    'où acheter du thé',
    'est-ce que le café périme',
    'كيف أصنع القهوة',
    'أين أشتري القهوة',
    'هل القهوة مفيدة',
    'أي قهوة أفضل',
    '咖啡怎么做',
    '什么是手冲咖啡',
    '咖啡可以放多久',
    'best tent for wind?',
    'قهوة؟',
  ])('recognizes %j', (search) => {
    expect(isQuestion(search)).toBe(true);
  });

  it.each([
    'hiking boots',
    'the who tickets',
    'can opener',
    'xiaomi mi 10',
    'mi casa',
    'iş ilanları ankara',
    'İş Bankası şube',
    'can yücel şiirleri',
    'آي فون 15 برو',
    'kim kardashian',
    'kahve makinesi',
    'wanderschuhe damen',
    'tienda de café',
    'café en grains',
    'قهوة عربية',
    '手冲咖啡',
    '几何',
    'how',
    '',
  ])('does not see one in %j', (search) => {
    expect(isQuestion(search)).toBe(false);
  });
});
