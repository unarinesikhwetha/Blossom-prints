/* BLOSSOM PRINTS PRODUCT DATA: edit prices and products here.
   The price tables written in index.html must be updated by hand if a price changes. */
window.SHOP = {
  collections: [
    { id: 'prog',  title: 'Programmes', cover: 'lobola/lobola-1.jpg' },
    { id: 'choc',  title: 'Customised Chocolates', cover: 'weddings/weddings-7.jpeg' },
    { id: 'stick', title: 'Water/Wine Stickers', cover: 'lobola/lobola-2.jpeg' }
  ],
  // Programmes: price depends on the finish.
  finishes: { 'One-sided': 15, 'Two-sided': 17, 'One-sided with ribbon': 17, 'Two-sided with ribbon': 19,
    'One-sided with ribbon and stick': 19, 'Two-sided with ribbon and stick': 21 },
  // Stickers and chocolates: [minimum quantity, price each]. The lowest tier is the minimum order.
  tiers: { stick: [[50, 6.8], [100, 5.6], [200, 4.6]], choc: [[50, 22], [100, 20], [200, 18]] },
  packages: [
    [100, { 'One-sided': 3400, 'Two-sided': 3600, 'One-sided with ribbon': 3600, 'Two-sided with ribbon': 3800,
      'One-sided with ribbon and stick': 3800, 'Two-sided with ribbon and stick': 4000 }],
    [50, { 'One-sided': 2500, 'Two-sided': 2600, 'One-sided with ribbon': 2600, 'Two-sided with ribbon': 2700,
      'One-sided with ribbon and stick': 2700, 'Two-sided with ribbon and stick': 2800 }]
  ],
  notes: {
    prog: 'Printed programme personalised with your event details.',
    choc: 'Chocolate with a wrapper personalised for your event. Chocolate included.',
    stick: 'Personalised water or wine bottle sticker.'
  },
  // [id, collection, event, name, photo inside images/gallery/ ('' = no photo yet)]
  products: [
    ['p-lob1','prog','Lobola','Lobola Programme','lobola/lobola-1.jpg'],
    ['p-lob2','prog','lobola','Lobola Programme','lobola/lobola-4.jpeg'],
    ['p-lob3','prog','lobola','Lobola Programme, custom ribbon','lobola/lobola-5.jpeg'],
    ['p-lob4','prog','lobola','Lobola Programme, custom ribbon','lobola/lobola-6.jpeg'],
    ['p-wed1','prog','Wedding','Wedding Programme, custom ribbon','weddings/weddings-1.jpg'],
    ['p-wed2','prog','Wedding','Wedding Programme, white ribbon','weddings/weddings-6.jpg'],
    ['p-wed3','prog','Wedding','Wedding Programme, white ribbon','weddings/weddings-8.jpeg'],
    ['p-grad','prog','Graduation','Graduation Programme','graduations/graduations-1.jpg'],
    ['p-bd1','prog','Birthday','Birthday Programme, black and gold','birthdays/birthdays-1.jpg'],
    ['p-bd2','prog','Birthday','Birthday Programme, gold ribbon','birthdays/birthdays-2.jpg'],
    ['p-baby','prog','Baby shower','Baby Shower Programme','baby-showers/baby-showers-1.jpg'],
    ['p-init','prog','Initiation','Initiation Ceremony Programme','initiation/initiation-1.jpg'],
    ['p-corp','prog','Corporate','Corporate Programme','corporate/corp-1.jpeg'],
    ['p-oth1','prog','Other','Festive Gathering Programme','other/other-1.jpg'],
    ['p-oth2','prog','Other','Festive Gathering Programme','other/other-3.JPEG'],
    ['p-fun','prog','Funeral','Funeral Programme',''],
    ['p-chu','prog','Church','Church Programme',''],
    ['c-lob','choc','Lobola','Lobola Chocolate','lobola/lobola-3.jpeg'],
    ['c-wed','choc','Wedding','Wedding Chocolate','weddings/weddings-7.jpeg'],
    ['c-grad','choc','Graduation','Graduation Chocolate','graduations/graduations-2.jpg'],
    ['c-bd1','choc','Birthday','Birthday Chocolate, floral','birthdays/birthdays-3.jpg'],
    ['c-bd2','choc','Birthday','Birthday Chocolate, 50th','birthdays/birthdays-4.jpg'],
    ['c-baby','choc','Baby shower','Baby Shower Chocolate','baby-showers/baby-showers-2.jpg'],
    ['c-corp','choc','Corporate','Corporate Thank-you Chocolate','corporate/corp-2.jpeg'],
    ['s-lob','stick','Lobola','Lobola Bottle Sticker','lobola/lobola-2.jpeg'],
    ['s-wed','stick','Wedding','Wedding Bottle Sticker','weddings/weddings-3.jpg'],
    ['s-bd','stick','Birthday','Birthday Bottle Sticker','birthdays/birthdays-5.jpeg'],
    ['s-baby','stick','Baby shower','Baby Shower Bottle Sticker','baby-showers/baby-showers-4.jpeg'],
    ['s-fun','stick','Funeral','Funeral Bottle Sticker','funeral/funeral-1.jpeg']
  ].map(([id, col, event, name, img]) => ({ id, col, event, name, img: img && 'images/gallery/' + img })),
  // Printed pieces with no listed price (quote on WhatsApp).
  more: ['weddings/weddings-2.jpg','weddings/weddings-4.jpg','weddings/weddings-5.jpg','baby-showers/baby-showers-3.jpg','other/other-2.jpg']
};
