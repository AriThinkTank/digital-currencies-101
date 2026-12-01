/* Data used across the site. Every series lists its source. Figures as of late November 2026. */
window.DATA = {
  asOf: "November 2026",

  // IMF COFER, US dollar share of allocated FX reserves, end of Q4 each year (2026: Q2)
  cofer: {
    source: { label: "IMF COFER (via DaveManuel.com compilation of IMF data; latest IMF data brief, 30 Sep 2026)", url: "https://data.imf.org/en/news/imf-data-brief-september-30" },
    points: [
      [2000,69.7],[2001,70.8],[2002,64.9],[2003,63.5],[2004,63.3],[2005,64.9],[2006,63.7],[2007,62.6],
      [2008,62.9],[2009,62.2],[2010,61.9],[2011,62.5],[2012,61.8],[2013,61.7],[2014,62.7],[2015,64.2],
      [2016,64.7],[2017,62.7],[2018,62.1],[2019,61.3],[2020,59.5],[2021,59.4],[2022,59.0],[2023,59.0],
      [2024,58.4],[2025,56.5],[2026.5,56.7]
    ],
    cny: [[2016,1.0],[2020,2.3],[2025,2.0],[2026.5,2.1]]
  },

  // Total stablecoin supply, US$ billion (DefiLlama via news reports)
  stablecoinSupply: {
    points: [
      ["Nov 2024",190,"CCData via FXStreet","https://www.fxstreet.com/cryptocurrencies/news/stablecoin-volumes-surge-in-november-amid-rising-institutional-demand-for-digital-assets-202411282355"],
      ["Jan 2025",205,"DefiLlama via Decrypt","https://decrypt.co/352552/year-stablecoins-2025-record-growth-genius-act-floodgates"],
      ["Nov 2025",306,"DefiLlama via Decrypt","https://decrypt.co/352552/year-stablecoins-2025-record-growth-genius-act-floodgates"],
      ["Dec 2025",311,"CoinGecko Q4 report via Yahoo Finance","https://finance.yahoo.com/news/tether-posts-largest-crypto-revenue-142017187.html"],
      ["Mar 2026",311,"CoinGecko via ForkLog","https://forklog.com/en/?p=95352"],
      ["Jun 2026",320,"DEXTools","https://www.dextools.io/news/stablecoin-market-tops-320-billion-usdc-usdt-june-2026"],
      ["Oct 2026",302,"DefiLlama via CoinGape","https://coingape.com/usdt-hits-183b-and-usdc-holds-73b-as-no-other-stablecoin-breaks-the-5b-mark/"],
      ["16 Nov 2026",288.9,"DefiLlama via Stablecoin Insider","https://stablecoininsider.org/stablecoin-supply-snapshot-2026-11-16/"]
    ]
  },

  topStablecoins: {
    source: { label: "DefiLlama, 16 Nov 2026, via Stablecoin Insider", url: "https://stablecoininsider.org/stablecoin-supply-snapshot-2026-11-16/" },
    items: [["Tether (USDT)",175.33],["USD Coin (USDC)",69.24],["Sky Dollar (USDS)",5.34],["Ethena USDe",4.87],["Dai",4.63],["USD1",3.08],["Ripple USD",2.79],["Global Dollar",2.65],["PayPal USD",2.60]]
  },
  chains: {
    source: { label: "DefiLlama, 16 Nov 2026, via Stablecoin Insider", url: "https://stablecoininsider.org/stablecoin-supply-snapshot-2026-11-16/" },
    items: [["Ethereum",131.97],["Tron",93.83],["Solana",14.04],["BNB Chain",12.45],["Hyperliquid",6.05],["Base",5.30],["Arbitrum",3.89],["Polygon",2.82]]
  },

  hacks: {
    source: { label: "Exchange statements and security-firm reports compiled by Cointelegraph, Coincub, CryptoRank, Business Standard, Inc42", url: "https://cointelegraph.com/news/recap-binances-record-63b-hack-unfolded" },
    items: [
      ["Binance (Oct 2026)",6300,"Signing service reached with stolen engineer credentials; EIP-7702 used to sweep hot wallets. Attributed to North Korea by TRM Labs."],
      ["Bybit (Feb 2025)",1500,"Multisignature signing interface manipulated. FBI attributed to North Korea."],
      ["Ronin bridge (Mar 2022)",625,"Validator keys for a gaming chain's bridge obtained by North Korean hackers."],
      ["Bitget (Sep 2026)",388,"Flaw in a vendor's security product."],
      ["Drift Protocol (H1 2026)",295,"Largest DeFi theft of the first half of 2026."],
      ["Kelp DAO (H1 2026)",292,"Second largest theft of the first half of 2026."],
      ["WazirX, India (Jul 2024)",234,"Multisignature wallet taken over. Users waited over a year until a Singapore court approved a restructuring."],
      ["CoinDCX, India (Jul 2025)",44,"Internal operational account drained. The company absorbed the loss."]
    ]
  },

  illicit2025: {
    source: { label: "Chainalysis 2026 Crypto Crime Report, via The Block and Help Net Security", url: "https://www.theblock.co/post/384753/crypto-crime-150-billion-usd-2025-state-actors-scale-onchain-chainalysis" },
    total: 154, sanctions: 104, scamsLow: 14, scamsHigh: 17, laundering: 82, stableShare: 84, btcShare: 7, nkTheft: 2
  },

  erupee: {
    source: { label: "RBI annual reports, via Deccan Herald and Devdiscourse", url: "https://www.devdiscourse.com/article/business/3925952-decline-in-retail-cbdc-circulation-observed-for-fy26-despite-rbis-initiatives" },
    points: [["Mar 2024",234],["Mar 2025",1016],["Mar 2026",772]]
  },

  slReserves: {
    source: { label: "CBSL External Sector Performance releases, 2026", url: "https://www.cbsl.gov.lk/en/node/20956" },
    points: [["Dec 25",6.8],["Feb 26",7.3],["Mar 26",7.0],["Apr 26",6.8],["May 26",6.9],["Jun 26",6.5],["Jul 26",6.6],["Aug 26",6.9]]
  },

  remitCosts: {
    source: { label: "World Bank, Remittance Prices Worldwide, Issue 53 (Q1 2025)", url: "https://remittanceprices.worldbank.org/sites/default/files/rpw_main_report_and_annex_q125_1_0.pdf" },
    global200: 6.49, global500: 4.26, southAsia: 4.80, digitalMTO: 3.55, sdg: 3
  },

  india: {
    reservesUSDbn: 719.5, reservesDate: "6 Nov 2026",
    reservesSource: "https://timesofoman.com/article/179133-indias-forex-reserves-climb-to-71955-billion-gold-holdings-surge-221-billion-rbi",
    depositsLakhCr: 253.77, depositsDate: "31 Dec 2025",
    depositsSource: "https://www.lokmattimes.com/business/indian-banks-deposits-cross-rs-253-lakh-crore-as-of-dec25-rbi/amp/",
    reservesLakhCr: 67.59,
    remitQ4FY26: 43.5, remitQ4FY25: 33.9,
    remitSource: "https://rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=62890",
    traders: 39, holdingsUSDbn: 2.1,
    tradersSource: "https://www.emirates247.com/business/india-central-bank-backs-crypto-ban-as-tax-department-warns-of-evasion-risks/3408"
  },
  sriLanka: {
    reservesUSDbn: 6.9, reservesDate: "end Aug 2026", reservesSource: "https://www.cbsl.gov.lk/en/node/20956",
    remitJanOct26: 7.6, remitSource: "https://www.ft.lk/front-page/Record-workers-remittances-in-Oct-first-10-months/44-799827",
    depositsTrLKR: 20.6, depositsSource: "https://www.ft.lk/front-page/Bank-profits-rise-13-as-assets-top-Rs-26-t/44-798233",
    lkrPerUSD2025: 309.99, ytdDep2026: 6.8, rateSource: "https://www.cbsl.gov.lk/en/node/21117"
  },

  fx: { usdShareTrades: 89, turnoverTn: 9.6, source: "https://www.bis.org/media-releases/20250930-global-fx-trading-hits-96-trillion-day-april-2025-and-otc-interest-rate-derivatives-surge-79" },
  mbridge: { volumeBn: 55.5, tx: 4000, ecnyShare: 95, source: "https://www.theblock.co/post/386057/china-led-cross-border-cbdc-platform-mbridge-surges-past-55-billion-in-transaction-volume-reuters", saudiExit: "https://cointelegraph.com/news/saudi-arabia-exits-china-backed-mbridge-cbdc-project-ft" },
  stdChartered: { emSavingsNow: 173, emSavings2028: 1220, shareDeposits: 2, source: "https://investinglive.com/Cryptocurrency/standard-chartered-warns-of-a-us1tn-deposit-flight-from-em-banks-as-stablecoins-surge-20251008/amp" },
  market: { totalPeakTn: 4.28, peakDate: "7 Oct 2025", totalNowTn: 2.19, nowDate: "17 Nov 2026", btcNow: 64838, btcPeak: 126000,
    src1: "https://coinstats.app/news/af38702d41e3e3eed34f0aa22e5937ff8d5ff0d6f52ca76c11d8d960dff5cf17_Why-Is-Crypto-Crashing-in-2026-Real-Reasons-and-Will-It-Recover/",
    src2: "https://coincodex.com/article/95501/daily-market-update-for-november-17-2026/" },
  mica: { casps: 244, source: "https://ecovis.lt/?p=9652" }
};
