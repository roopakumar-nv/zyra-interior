/* Config: storage key, SVG icons, unit lists, and fictional sample data.
   Browser-la direct open pannum. ES modules use panna maattom (file:// CORS issue),
   adhunaal ellam ZI namespace-la this parom. */
(function (ZI) {
  ZI.KEY = 'zyra_interior_v1';

  /* Icons: emoji illai, inline SVG mattum. */
  ZI.ICON = {
    plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 6-6 6 6 6"/></svg>',
    room:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18v10H3z"/><path d="M6 10V6h12v4M9 14h6"/></svg>',
    edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5 4 4M4 20l4-.8L19 8.2a2 2 0 0 0-3-3L5 16.2z"/></svg>',
    trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    part:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    pay:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m20 6-11 11-5-5"/></svg>',
    empty:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16v13H4zM4 7l2-3h12l2 3M9 12h6"/></svg>',
    sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4a8.5 8.5 0 1 0 11.5 11.5z"/></svg>',
    print:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 8V3h10v5M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/></svg>',
    chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5a8 8 0 0 1-11.7 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5"/></svg>'
  };

  ZI.ITEM_UNITS = ['nos','sq ft','rft','set'];
  ZI.PART_UNITS = ['sq ft','rft','nos','set'];
  ZI.PAY_MODES  = ['UPI','Bank transfer','Cash'];

  /* Sample data: fictional clients mattum. Real names / phone / personal data inga illa. */
  ZI.seed = function () {
    return { theme:'dark', selected:'c1', clients:[
      { id:'c1', name:'Sample Client A', site:'Sample Residence', date:'2026-12-20', discount:1500,
        rooms:[
          { id:'r1', name:'Living Room', items:[
            { id:'i1', name:'UPVC Sliding Window', qty:2, unit:'nos', rate:0, children:[
              { id:'p1', name:'Outer Frame', qty:24, unit:'rft', rate:420 },
              { id:'p2', name:'Shutter Panel', qty:24, unit:'sq ft', rate:380 },
              { id:'p3', name:'Toughened Glass', qty:24, unit:'sq ft', rate:260 },
              { id:'p4', name:'Hardware & Lock', qty:2, unit:'set', rate:850 }
            ]},
            { id:'i2', name:'Balcony Door', qty:1, unit:'nos', rate:0, children:[
              { id:'p5', name:'Door Frame', qty:16, unit:'rft', rate:460 },
              { id:'p6', name:'Door Shutter', qty:16, unit:'sq ft', rate:440 },
              { id:'p7', name:'Glass & Handle', qty:1, unit:'set', rate:3200 }
            ]}
          ]},
          { id:'r2', name:'Bedroom', items:[
            { id:'i3', name:'Casement Window', qty:1, unit:'nos', rate:0, children:[
              { id:'p8', name:'Frame & Shutter', qty:12, unit:'sq ft', rate:720 },
              { id:'p9', name:'Glass & Hardware', qty:1, unit:'set', rate:2400 }
            ]}
          ]}
        ],
        payments:[ { id:'pay1', date:'2026-12-21', amount:25000, mode:'UPI', note:'Advance' } ]
      },
      { id:'c2', name:'Sample Client B', site:'Sample Office', date:'2026-12-23', discount:0,
        rooms:[
          { id:'r3', name:'Cabin Partition', items:[
            { id:'i4', name:'PVC Partition with Glass', qty:65, unit:'sq ft', rate:520, children:[] }
          ]}
        ],
        payments:[] }
    ]};
  };
})(window.ZI = window.ZI || {});
