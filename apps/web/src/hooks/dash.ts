// weeeeee i got some mock data here for now

import { useState } from "react";

export const useDash = () => {
  const [majorIndices] = useState([
    {
      name: "SENSEX",
      value: 67845.32,
      change: 248.75,
      changePercent: 0.37,
    },
    {
      name: "NIFTY 50",
      value: 20312.85,
      change: -45.2,
      changePercent: -0.22,
    },
    {
      name: "BANK NIFTY",
      value: 45687.9,
      change: 156.8,
      changePercent: 0.34,
    },
    {
      name: "NIFTY IT",
      value: 28945.6,
      change: -89.45,
      changePercent: -0.31,
    },
  ]);

  const [trendingStocks] = useState([
    { symbol: "RELIANCE", price: 2856.75, change: 34.2, changePercent: 1.21 },
    { symbol: "TCS", price: 3724.8, change: -18.95, changePercent: -0.51 },
    { symbol: "HDFCBANK", price: 1642.3, change: 12.85, changePercent: 0.79 },
    { symbol: "INFY", price: 1589.45, change: -8.7, changePercent: -0.54 },
    { symbol: "ICICIBANK", price: 986.2, change: 15.6, changePercent: 1.61 },
    { symbol: "BHARTIARTL", price: 1245.9, change: 22.35, changePercent: 1.83 },
  ]);

  const [topGainers] = useState([
    { symbol: "ADANIPORTS", price: 782.45, changePercent: 6.13 },
    { symbol: "TATASTEEL", price: 134.8, changePercent: 6.18 },
    { symbol: "JSWSTEEL", price: 856.3, changePercent: 4.77 },
  ]);

  const [topLosers] = useState([
    { symbol: "TECHM", price: 1289.6, changePercent: -4.83 },
    { symbol: "WIPRO", price: 445.2, changePercent: -4.08 },
    { symbol: "LTIM", price: 5234.75, changePercent: -3.49 },
  ]);

  const [newsArticles] = useState([
    {
      title:
        "Sensex climbs 250 points as banking stocks rally ahead of RBI policy meeting",
      summary:
        "Indian benchmark indices gained momentum in morning trade with banking and financial stocks leading the charge as investors await the Reserve Bank of India's monetary policy decision...",
      time: "2 hours ago",
      source: "Economic Times",
      image:
        "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=250&fit=crop&auto=format",
      url: "https://economictimes.indiatimes.com/markets",
    },
    {
      title:
        "Nifty IT index falls 2% as global tech selloff continues amid AI concerns",
      summary:
        "Technology stocks faced pressure following overnight weakness in US tech giants and growing concerns over artificial intelligence spending and regulatory scrutiny...",
      time: "3 hours ago",
      source: "Business Standard",
      image:
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=250&fit=crop&auto=format",
      url: "https://business-standard.com/topic/markets",
    },
    {
      title:
        "Adani Group stocks surge up to 6% on strong Q3 earnings and infrastructure growth",
      summary:
        "Adani portfolio companies gained significantly after the conglomerate reported better-than-expected quarterly results and announced major infrastructure expansion plans...",
      time: "4 hours ago",
      source: "Mint",
      image:
        "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=400&h=250&fit=crop&auto=format",
      url: "https://livemint.com/market",
    },
    {
      title:
        "Foreign investors pump ₹8,500 crore into Indian equities, boosting market sentiment",
      summary:
        "Foreign institutional investors have turned net buyers after months of selling, providing crucial support to equity markets amid global economic uncertainties...",
      time: "5 hours ago",
      source: "CNBC-TV18",
      image:
        "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&h=250&fit=crop&auto=format",
      url: "https://cnbctv18.com/market",
    },
    {
      title:
        "RBI monetary policy preview: Markets expect 25 bps rate cut amid inflation moderation",
      summary:
        "Analysts predict the central bank may begin its rate cutting cycle as inflation shows signs of moderation, but concerns over food prices remain a key factor...",
      time: "6 hours ago",
      source: "MoneyControl",
      image:
        "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=400&h=250&fit=crop&auto=format",
      url: "https://moneycontrol.com/news/business/markets",
    },
    {
      title:
        "Renewable energy stocks soar as government announces new solar policy framework",
      summary:
        "Clean energy companies witnessed significant gains following the government's announcement of enhanced incentives and streamlined approval processes for solar projects...",
      time: "7 hours ago",
      source: "Reuters India",
      image:
        "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=400&h=250&fit=crop&auto=format",
      url: "https://reuters.com/markets/asia",
    },
    {
      title:
        "Pharmaceutical sector outperforms as generic drug exports show strong growth",
      summary:
        "Indian pharma companies reported robust export numbers, driven by increased demand for generic medications in key markets including the US and Europe...",
      time: "8 hours ago",
      source: "Financial Express",
      image:
        "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=250&fit=crop&auto=format",
      url: "https://financialexpress.com/market",
    },
  ]);

  return {
    majorIndices,
    trendingStocks,
    topGainers,
    topLosers,
    newsArticles,
  };
};
