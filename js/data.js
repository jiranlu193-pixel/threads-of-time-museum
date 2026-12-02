// ============================================================
// The Museum of Historic European Jewellery — Collection Data
// MVJE · Est. MMXXVI
// ============================================================

export const MUSEUM = {
  name: 'Museum of Historic European Jewellery',
  short: 'MHEJ',
  mono: 'MVJE',
  tagline: 'Eight Centuries Worn Close to the Skin',
  sub: 'From the cloistered gold of the Middle Ages to the machine-age geometry of the Jazz Years — twenty-four masterworks, each one waiting beneath your fingertip.'
};

export const PERIODS = [
  {
    id: 'medieval',
    num: 'I',
    name: 'Medieval',
    en: 'The Middle Ages',
    years: 'c. 476 — 1450',
    tag: 'Faith & Protection',
    desc: 'Under the vaulted gloom of cathedrals and scriptoria, gold and gemstones spoke first to God and only then to man. Jewellery of this age was theology you could hold — reliquaries, crosses, and inscribed rings carried the entire weight of belief, and quietly laid the groundwork for every secular splendour that followed.',
    essay: 'To understand medieval jewellery, one must first abandon the modern idea of ornament. A jewel of the thirteenth century was not decoration; it was an instrument. It healed the sick, sealed oaths, warned of poison, and interceded with Heaven. Gold was valued less for its lustre than for its incorruptibility — a metal that did not tarnish was a natural metaphor for the immortal soul. Sapphires, sourced through Arab traders from Ceylon, were believed to grow cool in the presence of iniquity; amethysts sobered the drunk and steadied the mind in prayer. Every stone was assigned a patron virtue, a planet, a scripture. The lapidary arts were taught alongside theology in monastic workshops, and the finest craftsmen were often clerics themselves. When crusaders returned from the East with Byzantine cloisonné and caravan sapphires, they carried home not merely treasure but a visual grammar — halo-form brooches, enamelled reliquary pendants — that would dominate European taste for three centuries. In this gallery, three works show how completely jewellery and faith were fused: a portable reliquary, a royal oath made metal, and a love token that doubles as an amulet.',
    items: [
      {
        id: 'm1',
        name: 'Reliquary Cross Pendant',
        date: 'c. 1250',
        origin: 'Constantinople',
        materials: ['Gold', 'Champlevé Enamel', 'Amethyst'],
        oneLine: 'A portable sanctuary, sealed in gold and glass',
        model: 'crossPendant',
        palette: { metal: '#d9a441', gem: '#8f5fd6', gem2: '#3a6fd8', accent: '#f4f6ff' },
        img: 'images/jpg/m1.jpg',
        story: {
          bg: 'After the Fourth Crusade (1204) sacked Constantinople and scattered its sacristies across Europe, relic cults swept the continent with evangelical force. The faithful believed that bodily contact with a saint — a finger bone, a thread of hair, a splinter of the True Cross — could protect against plague, shipwreck, and sudden death. Yet most relics could never be touched; they lived behind altar grille and monastic lock. The reliquary pendant solved the problem elegantly: a miniature shrine, hollow at its heart, that carried sanctity against the skin. Surviving inventories from cathedral treasuries list such pendants alongside chalices and censers — liturgical instruments, not trinkets. Their owners wore them over the breast precisely where later ages would wear medals and lockets, a practice so widespread that preachers complained congregations weighed more with their jewels than with their sins.',
          craft: 'The cross is raised by repoussé from a single sheet of gold, then enriched with champlevé enamel: cells carved into the metal are flooded with powdered glass and fired until the colour sinks level with the gold walls, producing the saturated blues and violets that Byzantine workshops guarded as trade secrets. At the crossing sits a polished cabochon amethyst — cut en cabochon, not faceted, because medieval lapidaries believed the natural, rounded form of a stone was God\'s work and cutting it an act of vanity. The amethyst acts as a lens: the relic within was visible, dimly and mysteriously, through the gem, making the act of looking itself a devotion. Hair-fine filigree scrollwork at the terminals imitates vines of the True Vine, and the reverse carries a Latin blessing incised in the manner of a charter.',
          legacy: 'Reliquary pendants were rarely owned by one family for more than two generations; they were bequeathed to shrines, endowing the giver with perpetual prayers. This circumstance preserved many of them in church treasuries — which is why museum examples survive at all. The lineage runs unbroken to the present: when a Catholic bishop is invested, he still receives a pectoral cross on a ribbon, and Elizabeth II wore a reliquary pendant containing a relic of the True Cross at her coronation in 1953. The sanctuary sealed in this small Byzantine goldwork never stopped travelling.'
        }
      },
      {
        id: 'm2',
        name: 'Coronation Ring',
        date: '11th century',
        origin: 'Western Europe',
        materials: ['Gold', 'Sapphire', 'Niello'],
        oneLine: 'The ring by which a king married his kingdom',
        model: 'coronationRing',
        palette: { metal: '#d9a441', gem: '#2b58d8', gem2: '#d1224a', accent: '#f4f6ff' },
        img: 'images/jpg/m2.jpg',
        story: {
          bg: 'In the medieval coronation rite — codified in the so-called Second Recension used for English kings — the moment of highest solemnity was not the placement of the crown but the delivery of the ring. The officiating bishop pronounced: "Receive the ring of dignity, the seal of the Holy Faith, by which thou wast betrothed to thy kingdom" — sponsus regni, bridegroom of the realm. The metaphor was deliberately nuptial and juridical at once: a marriage could not be dissolved, and a seal authenticated law. Kings from Canute to Henry III are documented receiving such rings; several survive in the treasury of Aachen, where emperors of the Holy Roman Empire were crowned for six hundred years with the same golden hoop. To lose one\'s coronation ring was to lose the story of one\'s reign: the ring of Emperor Conrad II was so venerated that it was buried with him, prompting a famous theft when his tomb was opened a century later.',
          craft: 'The ring is forged — not cast — from heavy bar gold, hammered and annealed repeatedly to produce a band of exceptional density, because a coronation ring had to survive generations of being pressed onto anointed fingers. The sapphire is left en cabochon, its natural dome uncut; medieval gem theory held that the unworked stone displayed God\'s geometry, and the deep blue was read as a fragment of heaven brought down. Beneath the bezel, a niello-inlaid plaque carries the cross pattern of a sacral seal. The friction of a thousand ceremonies has polished the band into a soft sheen that no modern patinator can convincingly reproduce — the physical archive of hands that ruled.',
          legacy: 'The form never died. Every English monarch since Victoria has taken an oath with a coronation ring of this shape; Victoria\'s own 1838 ring was mis-sized to her finger and had to be sawed on afterward — a royal jewel administered in pain. When Charles III was crowned in 2023, the ring pressed onto his finger was made for the coronation of William IV in 1831, its sapphire glittering with the same meaning assigned to it a thousand years ago: sovereigns do not wear this ring, they are wed to it.'
        }
      },
      {
        id: 'm3',
        name: 'Ring Brooch with Love Inscription',
        date: 'c. 1300',
        origin: 'England',
        materials: ['Gold', 'Sapphire', 'Engraved French Verse'],
        oneLine: '"I am here in place of a friend" — worn on the breast',
        model: 'ringBrooch',
        palette: { metal: '#d9a441', gem: '#2b58d8', gem2: '#a3122e', accent: '#f4f6ff' },
        img: 'images/jpg/m3.jpg',
        story: {
          bg: 'The ring brooch was the most ubiquitous jewel of the later Middle Ages — worn by men and women alike, fastening the throat-lace of a gown or the edge of a mantle. It was also the era\'s most democratic love token: sumptuary laws restricted crowns and pearls, but a small gold annular brooch engraved with a verse was within reach of the flourishing merchant class. Its inscriptions form an entire emotional vocabulary of medieval France — "Je vous aime de toute ma puissance" (I love you with all my power), "AMOR VINCIT OMNIA" (Love conquers all), and the tender formula on this piece: "IO SVI ICI EN LIEV DE AMI" — I am here in place of a friend. Poets of the day understood the device instantly; Chaucer\'s readers knew that a brooch inscribed "Amor vincit omnia" placed upon Prioress Eglantine\'s habit was a small, sly character study.',
          craft: 'The brooch is cast by the lost-wax method, then chased to sharpen every contour. The French verse is engraved in lombardic capitals around the hoop with a burin, the letters once filled with black niello to make them legible at a distance. The single sapphire — sapphires were believed to comfort the heart of the wearer — is set in a raised collet pierced with Gothic tracery, tiny mouchettes and flame cusps borrowed directly from cathedral window design. The pin, of drawn steel, is now lost, as is typical; its absence reminds us these were working objects, opened and closed daily for decades.',
          legacy: 'Thousands of ring brooches have been excavated — from London\'s Thames mud by mudlarks, from ploughed fields by detectorists, and, poignantly, from graves. Many were found positioned over the breast or clasped in the hand of the buried, the inscription still readable after six centuries. A dealer\'s catalogue is a census of vanished loves: nearly every one was made to outlast its wearer, and most have.',
        }
      }
    ]
  },
  {
    id: 'renaissance',
    num: 'II',
    name: 'Renaissance',
    en: 'Rinascimento',
    years: '1400 — 1600',
    tag: 'The Light of the Human',
    desc: 'The rediscovery of antiquity woke the world to beauty made for its own sake. Jewellery migrated from the altar to the court, from sacred emblem to personal manifesto — Medici pearls, Fontainebleau enamels, the first confident glow of humanism on necks and fingertips.',
    essay: 'The Renaissance changed what a jewel was for. As banking fortunes replaced feudal ones, wealth became portable and display became political. A court portrait was a résumé, and jewels were its footnotes: Holbein\'s sitters wear enseignes that announce loyalty, pendants that announce lineage, rings that announce alliances. The great workshops of Milan, Antwerp, Nuremberg, and Augsburg now served princes who demanded innovation rather than repetition, and designers like Hans Holbein the Younger and Étienne Delaune produced jewel drawings that survive in albums at the Victoria & Albert Museum — the first paper evidence that jewellery had become an art of design, not merely of gold. Three technical revolutions made this possible: the table-cut and rose-cut diamond gave gems sparkle for candlelit halls; newly reopened classical sources supplied a vocabulary of putti, cameos, and allegory; and global sea routes flooded Europe with baroque pearls, emeralds, and the first diamonds of India\'s Golconda mines. Beneath the glitter ran a deeper current — the Renaissance was the first age to wear jewellery as autobiography. A ship pendant was a wager on the new world; a monogram was a marriage contract in gold. In the items of this gallery, the humanist motto rings clear: man, not God alone, is now the measure.',
    items: [
      {
        id: 'r1',
        name: 'Ship Pendant',
        date: 'c. 1580',
        origin: 'Italy · Flanders',
        materials: ['Gold', 'Baroque Pearl', 'Enamel', 'Emerald'],
        oneLine: 'The age of discovery, pinned to a breast',
        model: 'shipPendant',
        palette: { metal: '#d9a441', gem: '#1fa860', gem2: '#d1224a', accent: '#f7f2e2' },
        img: 'images/jpg/r1.jpg',
        story: {
          bg: 'No age was more obsessed with the sea than the sixteenth. Magellan\'s globe had been circled within living memory; the Spanish treasure fleets made and unmade fortunes; and the ship pendant became the era\'s emblem of ambition, hazard, and providence. Such pendants appear in the 1587 inventory of Grand Duke Ferdinando I de\' Medici, and in Flemish portrait painting they hang from dowager widows and young brides alike — everyone, it seems, had a stake in the cargo routes. The ship signified more than trade: it was the ars moriendi in miniature, the soul\'s voyage, and a wish of fair winds to the wearer\'s particular venture — a dowry crossing the Alps, an embassy to London, a merchant convoy toward the Indies.',
          craft: 'The finest ship pendants practice what connoisseurs call paragone — a contest between nature and art. Here the hull is an elongated baroque pearl, chosen not despite but because of its irregularity: the asymmetric bulge becomes the ship\'s amidships belly, the nacreous streaks its foam. Goldsmiths worked from models by shipwrights; the rigging is drawn gold wire, the shrouds plausibly tensioned, the gunports pierced and hinged. Enamel — white fire-opal over blue foil — simulates painted sailcloth, and a single table-cut emerald crowns the mainmast. The technique of en ronde bosse (in-the-round) enamel, inherited from Burgundian fifteenth-century workshops, gives the hull\'s figurehead its lifelike pallor.',
          legacy: 'Ship jewels document the exact moment European wealth changed shape: when fortunes moved from land to cargo, the housewife\'s treasury became a fleet pinned in gold. They also founded a genre that never closed — nautical brooches reappear in every age of empire, and when Charles Dickens gave his daughter a ship brooch he was, knowingly or not, quoting a Medici inventory. Museums from Vienna to Baltimore display them still, each hull of pearl riding an immobile sea.'
        }
      },
      {
        id: 'r2',
        name: 'Enseigne — Hat Jewel of the Sun',
        date: 'c. 1550',
        origin: 'France',
        materials: ['Gold', 'Table-cut Diamonds', 'Ruby'],
        oneLine: 'A court decoration that glittered with every step',
        model: 'hatJewel',
        palette: { metal: '#d9a441', gem: '#d1224a', gem2: '#f4f6ff', accent: '#f4f6ff' },
        img: 'images/jpg/r2.jpg',
        story: {
          bg: 'The enseigne — from the Latin enseigne, a standard or banner — was pinned to the side of the flat cap and beret worn by every gentleman of consequence. It functioned as a portable coat-of-arms, a statement of allegiance, and often as a courtly joke at one\'s own expense: enseignes survive shaped as skulls, as frogs, as broken columns. But the most prestigious type was astronomical. Kings wore suns, and the sun meant the king. Francis I of France and his Habsburg rival Charles V both deployed solar imagery precisely because of its double meaning — the ancient sun-symbol of Louis XI, and the astute political claim that a monarch, like the sun, has no equal. An ambassador reporting home in 1540 noted that the French king "wore upon his cap a sun of diamonds, and beneath it the motto of his Order, so that all men might read his favour."',
          craft: 'The rays are set with table-cut diamonds — the first standardized diamond cut of Europe, a flat-topped pyramid that turns the stone into a little mirror rather than a prism. In the candlelit halls of Fontainebleau this was exactly right: candle flames strike flat facets into hot white points, while modern brilliant cuts would have looked lifeless under those same conditions. The central ruby, likely sourced from Burma through Venetian intermediaries, sits in a raised closed collet backed with gold foil to deepen its colour — a trick of foil-backed settings that Renaissance goldsmiths guarded jealously. Each diamond collet is articulated on a hidden spring, so the whole jewel trembles as the wearer moves: it does not merely reflect light, it performs it.',
          legacy: 'The enseigne died with the flat cap, around 1620, but its logic — the jewel as political emblem worn on the person — merely migrated: to the orders-of-chivalry badges, the epaulette stars, and the sunburst insignia of the Age of Kings. Thediamond sun on this gallery wall is the ancestor of every glittering star on every ceremonial breast since.'
        }
      },
      {
        id: 'r3',
        name: 'Interlaced Monogram Pendant',
        date: 'c. 1570',
        origin: 'Spain',
        materials: ['Gold', 'Emeralds', 'Pearls'],
        oneLine: 'Two family names, no longer to be told apart',
        model: 'monogramPendant',
        palette: { metal: '#d9a441', gem: '#1fa860', gem2: '#f4f6ff', accent: '#f2ead8' },
        img: 'images/jpg/r3.jpg',
        story: {
          bg: 'Sixteenth-century marriage among the great houses was less a romance than a merger, negotiated by lawyers with dowry schedules thicker than Bibles. The interlaced monogram — two initials worked into one cypher — became its visual seal. Such pendants were commissioned for the betrothal, blessed at the altar, and then entered the legal record: Spanish dowry inventories (cartas dotalias) describe them with notarial precision, "una joya de dos letras de oro contrapuestas..." — a jewel of two letters of gold set against each other — down to the number of stones. When Philip II of Spain married Anne of Austria in 1570, court festival books described monogram jewels combining their initials amid allegories of Concord and Hymen. The pendant you see performs the same act: an agreement, readable in gold, that two lineages will now answer to one name.',
          craft: 'The letters are executed in filigree of drawn gold — wire pulled through drawplates to hair-fine regularity, then worked with tweezers into calligraphic curves that follow the ductus of the contemporary Spanish court hand. The joins are soldered with an invisible seam using a gold-silver-copper alloy calibrated to melt just below the body metal, a technique documented in Benvenuto Cellini\'s Treatises. Emeralds — Colombian stones arriving through Seville\'s Casa de Contratación after the 1560s — mark the crossings of the letters, as if the alliance itself were where the light is pinned. Below hang three Oriental pearls on articulated links, their gentle clicking the pendant\'s own music.',
          legacy: 'The monogram jewel is the direct ancestor of the crowned cyphers that later dynasties wore on everything from buckles to porte-couteaux, and of the double-initial lockets of every provincial wedding since. Heraldry was about blood; the monogram was about choice. It remains the single most personal thing a jeweller can be asked to make.'
        }
      }
    ]
  },
  {
    id: 'baroque',
    num: 'III',
    name: 'Baroque',
    en: 'Le Grand Siècle',
    years: '1600 — 1715',
    tag: 'The Theatre of Light',
    desc: 'Light was power. In candle-gilded palaces, rose-cut diamonds and baroque pearls burned against black lace, and every jewel became a small baroque opera — theatrical, asymmetric, and magnificently alive.',
    essay: 'Baroque Europe rebuilt itself around light. Theology, stagecraft, and statecraft converged on the same insight: whoever commands illumination commands attention, and whoever commands attention commands minds. Jewel architecture responded with a new physics. Stones were cut to catch and split candlelight — the rose cut with its triangular facets like a frozen splash; the pendeloque with its trembling drop. Silver replaced gold as the setting metal for diamonds, because silver\'s white reflection feeds a diamond\'s fire where gold\'s warmth dims it — an understanding of optics arrived at empirically three centuries before physics explained it. The great courts institutionalized the effect: Versailles under Louis XIV made candle-count a currency of status; a grand appartement evening might burn four thousand candles, and jewellery was engineered to win that war of photons. Meanwhile the baroque pearl — nature\'s own asymmetry — taught jewellers composition by accident, and the girandole earring, the rosette brooch, and the aigrette headpiece became the era\'s three great instruments. In the paintings of Velázquez and Van Dyck, these jewels appear so often they almost belong to the sitters\' bodies; that is the measure of their success. The gallery\'s three works each choreograph light differently: the fountain, the starfield, and the plume.',
    items: [
      {
        id: 'b1',
        name: 'Girandole Earrings',
        date: 'c. 1690',
        origin: 'Portugal · Spain',
        materials: ['Gold', 'Emeralds', 'Pearls', 'Diamonds'],
        oneLine: 'A fountain built for the candlelit ball',
        model: 'girandoleEarrings',
        palette: { metal: '#d9a441', gem: '#1fa860', gem2: '#f2ead8', accent: '#f2ead8' },
        img: 'images/jpg/b1.jpg',
        story: {
          bg: 'The girandole — from the French for a fountain-firework — answered a specific problem: how to be seen from thirty feet away, across a candlelit gallery, by someone deciding whom to speak to. Its three-pendant structure, a surmount plus three drops, distributed sparkle at ear, jaw, and shoulder, so that the wearer glittered at every angle of the quadrille. Iberian courts favoured them disproportionately; Spanish and Portuguese inventories of the 1690s list girandoles "de esmeraldas" in almost every dowry of consequence, fed by the emerald mines of Muzo and Chivor in the New World. The Jesuit chronicler of Lisbon wrote that at a royal christening the princess\'s earrings "threw green fire upon the altar cloth, as if spring had been poured upon the marble."',
          craft: 'Each component is hinged separately — the surmount articulates at the lobe, each drop on its own pivot — so the earriings move with the wearer rather than against her. The gold backplates are pierced openwork, a critical refinement: light enters the emeralds from behind, and closed-back stones would have gone dark. The emeralds are Colombian, cut en cabochon or in early step cuts to preserve weight, and set with minimal metal — the "star setting" that Iberian jewellers used to make a stone appear to float. Pearls, probably from the pearl fisheries of Margarita Island, terminate each drop with the coolness that stops a composition from overheating.',
          legacy: 'When the girandole finally fell from fashion after 1770, it was reincarnated within a decade as the négligée pendant earring of the neoclassical age — shorter, simpler, but with the same articulated spine. The form has never really left: any modern drop earring with a surmount and pendant is the girandole\'s grandchild, and the word survives in the trade catalogs of every auction house that sells "chandelier earrings" — a coinage the baroque would have found agreeably literal.'
        }
      },
      {
        id: 'b2',
        name: 'Rosette Brooch of Seville',
        date: 'c. 1660',
        origin: 'Seville, Spain',
        materials: ['Silver', 'Rose-cut Diamonds', 'Gold Backing'],
        oneLine: 'A whole constellation blooming on black satin',
        model: 'rosetteBrooch',
        palette: { metal: '#c9ced6', gem: '#f4f6ff', gem2: '#f4f6ff', accent: '#f4f6ff' },
        img: 'images/jpg/b2.jpg',
        story: {
          bg: 'Seville in 1660 was the customs gate of an empire — every legal shipment of American silver, Colombian emerald, and Oriental diamond passed through its Casa de Contratación and its guilds of silversmiths, the plateros. It was inevitable that Seville would invent a jewellery of diamonds: the city had the stones and, critically, the craftsmen trained to work silver, the ideal diamond-setting metal. The rosette brooch belongs to the Spanish genius for contrast — black satin and white fire — that foreigners found almost alarming. A French traveller wrote of a Sevillian señora at vespers that "her breast carried a snowfall of brilliants upon cloth of night, so that she seemed a constellation given a body."',
          craft: 'The brooch is a masterclass in the closed silver collet: each rose-cut diamond sits in a thin silver bezel whose sides are pierced so that light enters the stone from behind — essential, because a rose cut has no pavilion to return light entering the front. Beneath every silver collet lies a gold backing sheet, a detail of medical as much as aesthetic significance: silver sulphide blackens skin, and the gold liner prevented both stained complexion and corroded settings. The rose cut itself — a flat bottom, domed top faceted in triangular facets — was engineered for candlelight, returning a soft, liquid glow rather than the electric sparkle of the modern brilliant. Against black fabric, a field of rose cuts reads not as points of light but as a continuous luminous bloom.',
          legacy: 'The rose cut has never been improved upon for its intended conditions. Modern cutters can produce stones with twice the brilliance of a rose cut under electric light — and half its charm under candles. Contemporary designers (and the revivalists of the "antique cut" movement) cut roses today precisely to recapture this softness, and connoisseurs pay premiums for Georgian rose-cut diamonds that no laboratory can improve. Seville\'s calculation, that the soft light suits the truest fire, has been quietly vindicated for three and a half centuries.'
        }
      },
      {
        id: 'b3',
        name: 'Aigrette — Feather of Diamonds',
        date: 'c. 1710',
        origin: 'France',
        materials: ['Gold', 'Diamonds', 'Enamel'],
        oneLine: 'The ambition of wearing all of nature',
        model: 'aigrette',
        palette: { metal: '#d9a441', gem: '#f4f6ff', gem2: '#f2ead8', accent: '#f4f6ff' },
        img: 'images/jpg/b3.jpg',
        story: {
          bg: 'The aigrette takes its name from the white crest-plume of the egret, and its history from a collision of East and West. Ottoman sultans wore the aghrette — a heron\'s plume in a jewelled clip — as a badge of rank, and Western ambassadors returning from Constantinople brought the fashion home at the exact moment Europe fell in love with turquerie. By 1700 the aigrette was the obligatory summit of grand-dame dress: worn tilted above the fontange headdress or, later, pinned into the powdered tower of a court wig. But its deeper meaning was botanical and zoological ambition — the aigrette is jewellery pretending to be alive. Court commentators understood the wager: goldsmiths were claiming they could out-feather a bird.',
          craft: 'The jewel is built as a tremblant — every feather barbs is soldered to a coiled steel spring within the gold stem, so that the entire plume shivers with the wearer\'s smallest movement. The effect under candlelight is uncanny: the aigrette appears to breathe. Each barb is a rose-cut diamond in a silver collet, graduated along the stem from largest at the base to smallest at the tip, mimicking the taper of a real feather. The crescent mount, once backed with a true egret plume (removed for conservation decades ago), is engraved with acanthus and fired with translucent enamel over guilloché — the same engine-turned ground that would later make Fabergé famous.',
          legacy: 'The aigrette outlived the wig that bore it. It migrated into the turban ornaments of the nineteenth century, the aigrette tiaras of the Edwardian court, and ultimately the whimsy of every bridal comb with a diamond plume. When Hollywood wanted shorthand for delirious glamour in the 1930s, it put a diamond aigrette in Marlene Dietrich\'s hair. The bird, presumably, has mixed feelings.'
        }
      }
    ]
  },
  {
    id: 'georgian',
    num: 'IV',
    name: 'Georgian',
    en: 'The Age of Reason',
    years: '1714 — 1837',
    tag: 'Sentiment & Restraint',
    desc: 'The Age of Reason learned to speak of love and death in whispers: silver-set rose diamonds, hairwork under crystal, black enamel, twin hearts. In the long afterglow of the Enlightenment, jewellery mastered the art of talking about mortality without raising its voice.',
    essay: 'Georgian jewellery is a conversation between two apparently opposite forces. The first is neoclassical reason: the age of Hume and Johnson demanded proportion, and the riviere necklace — a single graduated line of light — is its perfect jewel, the golden mean worn on a collarbone. The second is sentiment, and it ran deeper than we now imagine. The eighteenth century industrialized remembrance: mourning rings were ordered by dozens, hairwork became a cottage industry with pattern books, and the language of stones ( ruby for passion, diamond for constancy, pearl for tears) was taught to schoolgirls. Sentimental jewellery was not morbid fashion but a technology of memory in an age before photography — when a person died, the hair brooch was the only image that could not be argued with. The period\'s technical signature is the closed-back silver-over-gold collet and the graduated riviere; its emotional signature is the double heart, the urn, the willow, the inscription cut inside a band where only the wearer can read it. The three works of this gallery — a river of light, a farewell in black enamel, and a knot of two hearts — are the era\'s complete dictionary: reason, mourning, love.',
    items: [
      {
        id: 'g1',
        name: 'Rivière Necklace',
        date: 'c. 1790',
        origin: 'England',
        materials: ['Silver-set Rose-cut Diamonds', 'Gold'],
        oneLine: 'The original river of light at the throat',
        model: 'riviere',
        palette: { metal: '#c9ced6', gem: '#f4f6ff', gem2: '#f4f6ff', accent: '#f4f6ff' },
        img: 'images/jpg/g1.jpg',
        story: {
          bg: '"Rivière" — river — was the trade\'s own metaphor for the graduated single strand that reached its perfect form in the late eighteenth century. Its ancestry is royal: the great diamond collets of the Portuguese crown, and the "Navarre necklace" of Spanish tradition. But by 1790 the riviere had been adopted by the English county families who made the Grand Tour and married their daughters into the quarterly dividends of the City. Its genius is anti-spectacle: where the Baroque had multiplied jewels, the neoclassical riviere reduces the whole idea of a diamond necklace to one continuous, quantified, measured line — Adam Smith\'s age drew its light in a ruled stroke. Etiquette manuals of the 1790s rated it the only diamond ornament appropriate for a woman in half-mourning, which tells you how precisely jewellery had been rationalized.',
          craft: 'Every stone is a rose- or old-mine-cut diamond in an individual closed-back silver collet, each collet hinged to its neighbours so the line conforms to the collarbone like a spine. The graduation is mathematical — the central stone roughly twice the diameter of the terminal stones, diminishing in a deliberate ratio — and the whole necklace can be converted: the collets unscrew from a hidden gold tube and reassemble as a tiara frame, brooches, or hair ornaments. This is the birth of the "converso" jewel, the convertible parure that made one purchase serve three occasions — arithmetic worthy of the age that invented the actuary.',
          legacy: 'The riviere is the founding document of the diamond line necklace, and every award-season "tennis necklace" of today is its simplification. Collectors pay the strongest premiums for graduated Georgian rivieres precisely because the effect cannot be faked: modern cutters cannot reproduce the candlelight behaviour of old-mine stones, and the graduation ratios were set by eye and rule, not by computer. The river, once charted, has never been re-routed.'
        }
      },
      {
        id: 'g2',
        name: 'Mourning Ring with Hairwork',
        date: '1785',
        origin: 'England',
        materials: ['Gold', 'Black Enamel', 'Plaited Hair', 'Rock Crystal'],
        oneLine: 'A long farewell, worn behind black crape',
        model: 'mourningRing',
        palette: { metal: '#d9a441', gem: '#f4f6ff', gem2: '#17161c', accent: '#f4f6ff' },
        img: 'images/jpg/g2.jpg',
        story: {
          bg: 'The Georgian English turned death into an economy of remembrance. It was standard testamentary practice — and had been since the seventeenth century — for a will to earmark a sum for mourning rings, distributed at the funeral to the named mourners. Samuel Johnson\'s will (1784) funded such rings; so did thousands of parish registers\' worth of tradesmen and spinsters. The ring was simultaneously a receipt for grief, a social notification, and, in the case of hairwork, a physical relic: plaited hair of the deceased, sealed under crystal. Etiquette codified everything — black enamel for a spouse, white enamel for an unmarried virgin deceased, pearls for tears, the deceased\'s name and age, and the date of death picked out in gold. A large funeral could distribute fifty identical rings; a single family\'s correspondence box might hold a generation of them.',
          craft: 'The band is gold, its shoulders enriched with black enamel fired over guilloché, and the inscription band carries the name, age, and date in gold lettering — the typography cut with a graver in the style of engraved plate. The bezel\'s rock crystal panel covers a plait of the deceased\'s hair worked in the "Prince of Wales" pattern, one of a dozen standard weaves catalogued by professional hairworkers who advertised in the same newspapers as the undertakers. The crystal is bevelled like a tiny window, so the hair catches daylight. Every element is legible, literal, and meant to be read at a funeral.',
          legacy: 'Mourning rings were the emotional currency of a pre-photographic age, and their disappearance is precisely datable: photography (the daguerreotype after 1839, and cheap carte-de-visite portraits after 1859) made the hair ring redundant within two generations. What survives is the sentiment in other forms — the lockets of the Victorians, the fingerprint jewellery of today. When a modern jeweller seals a lock of hair in resin for a grieving client, she is working, unknowingly, to a 1785 specification.'
        }
      },
      {
        id: 'g3',
        name: 'Double Heart and Ribbon Ring',
        date: 'c. 1810',
        origin: 'England',
        materials: ['Rose & White Gold', 'Rubies', 'Old-mine Diamonds'],
        oneLine: 'Metals and stones conspiring on a single sentence',
        model: 'doubleHeart',
        palette: { metal: '#d9a441', gem: '#d1224a', gem2: '#f4f6ff', accent: '#f7f9ff' },
        img: 'images/jpg/g3.jpg',
        story: {
          bg: 'The sentimental jewellery of the late Georgian decades — the age of the "language of flowers," of sentiment rings and friendship tokens — permitted what the religious sixteenth century and the rational eighteenth had both suppressed: the open declaration of feeling on the hand. The double heart, bound by a ribbon or crowned by flames, was one of its standard phrases, and its grammar was legible to everyone: two hearts, one knot, fire above or below to declare the nature of the union. Such rings changed hands at betrothal, at marriage, at "long engagement," and — poignantly — as separation tokens given when a lover sailed for the colonies. Jewellers published pattern books; a provincial goldsmith in Bath or Norwich could offer a dozen variants of the twin hearts in his shop window, each with its own stone vocabulary.',
          craft: 'The ring is executed in contrasted golds — rose gold for the heart set with rubies, white gold (or, in finer examples, silver-topped gold) for the heart set with old-mine diamonds — and the ribbon that binds them is worked from two twisted wires of each colour, so that the metals themselves enact the theme of two natures in one knot. The stones are close-set in cut-down collets with a bright-cut frame, so the hearts appear paved in fire. Inside the shank, engraved script usually carries the couple\'s initials and a date; surviving examples in museum collections are frequently found with two different sets of initials over-punched — a ring that outlived one love and was re-cut for another.',
          legacy: 'The double-heart motif never retired; it is the direct ancestor of the Victorian twin-heart brooch, the dearest hearts rings of the 1900s, and every joined-hearts pendant in a modern airport jewellery window. Its deeper legacy is conceptual: it established that a jewel can be a sentence — a claim about a relationship, made in materials, readable by anyone who knows the code. Every engagement ring with a diamond "because diamonds mean forever" is speaking Georgian.'
        }
      }
    ]
  },
  {
    id: 'victorian',
    num: 'V',
    name: 'Victorian',
    en: 'The Empress of Sentiment',
    years: '1837 — 1901',
    tag: 'An Empire\'s Heart',
    desc: 'Sixty-four years of national emotion, archived in brooches and rings: the young Queen\'s serpent betrothal ring, an empire in mourning jet, and the micro-mosaics of the Grand Tour — joy, grief, and wanderlust worn at the breast.',
    essay: 'No sovereign has ever functioned as her nation\'s jewellery editor as completely as Victoria. Her serpent betrothal ring (1839) launched a fashion that dominated the decade; her widowhood after 1861 turned an island into a nation of jet and black enamel; her Golden Jubilee (1887) revitalized the diamond trade overnight. The Victorian jewellery trade was the first to serve a mass middle class through machinery — the Birmingham jewelry quarter stamped out thousands of lockets a day — yet it coexisted with the highest handcraft: the Vatican\'s micromosaic workshops, Castellani\'s archaeological gold, and the hairwork specialists whose pattern-books taught widows to weave. The period divides itself into three emotional regimes — the young romantic court (serpents, hearts, posies), the Great Mourning (jet, gutta-percha, onyx, hairwork), and the late imperial aesthetic (Etruscan revival, Japanese influence, the first collet-set diamonds of De Beers\' new South African mines). The three works of this gallery each carry a piece of the Queen\'s own story: her betrothal, her widowhood, and the travel-mad era her subjects made of Roman ruins.',
    items: [
      {
        id: 'v1',
        name: 'Serpent Engagement Ring',
        date: '1839',
        origin: 'England',
        materials: ['Gold', 'Emerald', 'Rubies', 'Engraved Scales'],
        oneLine: 'The ouroboros, reborn as a love letter',
        model: 'serpentRing',
        palette: { metal: '#d9a441', gem: '#1fa860', gem2: '#d1224a', accent: '#f7f9ff' },
        img: 'images/jpg/v1.jpg',
        story: {
          bg: 'In February 1839, Prince Albert of Saxe-Coburg-Gotha proposed to Queen Victoria with a serpent ring — the snake with its tail in its mouth, the ancient ouroboros, symbol of eternity. The choice was not eccentric; it was fluent. Serpent jewellery had been a standard love token in the Romantic decades (Jane Austen\'s own ring was a serpent), and the symbolism — endless love, wisdom, guardianship — was printed in every sentimental gift-book of the day. But the royal example was a detonator. Within two years, serpent rings were the standard betrothal jewel of the English-speaking world, manufactured in Birmingham by the hundredweight, their coils adjusted to hold a heart, a locket of hair, or the stone of the lady\'s birth-month. When Victoria died in 1901, she was buried — by her own instruction — with Albert\'s serpent ring on her finger, after forty years of widowhood.',
          craft: 'The serpent is raised in gold by chasing and repoussé, its body modelled with individual scales cut by hand — a process demanding that the goldsmith work around a complete circumference without a single mis-struck scale. The head carries an emerald (the Queen\'s birthstone for May) in a raised collet, the eyes small rubies, and the tail enters the mouth in a seamless join that still defeats casual inspection. The shank is weighted and rounded for comfort, because such rings were worn permanently — a fact confirmed by the wear-polish on museum examples, which is strongest exactly where a century of handwriting would rest.',
          legacy: 'The serpent ring never became a period piece; it became a genre. It resurfaces at every fin-de-siècle and every revival of the romantic — the Arts and Crafts makers re-cut them, the 1920s kept them, and the present revival of "Victorian snake rings" in contemporary goldsmithing is really a tribute to one young woman\'s taste in 1839. Every jeweller who sells a snake ring today is quoting Victoria.'
        }
      },
      {
        id: 'v2',
        name: 'Mourning Brooch with Woven Hair',
        date: 'c. 1865',
        origin: 'England',
        materials: ['Gold', 'Black Enamel', 'Hairwork', 'Rock Crystal'],
        oneLine: 'Grief made wearable, down to the last strand',
        model: 'mourningBrooch',
        palette: { metal: '#d9a441', gem: '#17161c', gem2: '#6b4a2f', accent: '#f2ead8' },
        img: 'images/jpg/v2.jpg',
        story: {
          bg: 'When Prince Albert died of typhoid in December 1861, Victoria withdrew into a mourning that would last forty years and reorganize the visual culture of an empire. Court dress went black and stayed black; the mourning warehouses of London — Jay\'s on Regent Street above all — sold crape by the mile; and the jewellery of remembrance became a national industry. The mourning brooch was its keystone: worn at the breast, closest to the heart, typically containing hair of the deceased worked into a motif — a plait, a wheat-ear, a fly, a bouquet — under crystal or glazed enamel. The trade supported specialist hairwork studios (some employed thirty hands), professional pattern-books, and postal services for hair sent from the colonies. It is impossible to overstate how ordinary this was: a schoolgirl\'s diary might record the death of a classmate and the commissioning of a brooch in the same sentence as the weather.',
          craft: 'The brooch is an oval of gold bordered in black enamel with ivy — evergreen, fidelity, memory. The centre panel holds a lock of hair woven into the "palm" or wheat-sheath pattern, a weave requiring the hair to be boiled, sorted by colour and direction, and worked on a small frame with bobbins, in the manner of lace-making. The crystal cover is cut and polished to be optically dead — no distortion of the work beneath. On the reverse, an engraved cartouche carries the name and dates. The best examples are signed by the hairworker; the trade had its masters, as any craft does.',
          legacy: 'The industry died with the photograph. By 1890 the carte-de-visite album had taken over remembrance, and hairwork collapsed into a curiosity. Yet its logic is everywhere in the present: the cremation-ash glass bead, the fingerprint ring, the pressed-flower locket are all Victorian mourning brooches with new materials. The impulse — to keep a physical trace of a person against the skin — has never once gone out of production since 1865.'
        }
      },
      {
        id: 'v3',
        name: 'Micro-mosaic Brooch of the Colosseum',
        date: 'c. 1865',
        origin: 'Rome',
        materials: ['Gold', 'Glass Tesserae', 'Vatican Workshops'],
        oneLine: 'The Colosseum, condensed into a window three centimetres wide',
        model: 'mosaicBrooch',
        palette: { metal: '#d9a441', gem: '#3a6fd8', gem2: '#f4f6ff', accent: '#e8dcc2' },
        img: 'images/jpg/v3.jpg',
        story: {
          bg: 'The Grand Tour was the finishing school of the European gentry, and its diploma was a piece of jewellery. From the 1770s onward, young noblemen (and, increasingly, their sisters and wives) ended a Roman education with purchases from the city\'s mosaic workshops — and the supreme product was the micromosaic brooch: a landscape, an antiquity, or a ruin rendered in glass filaments finer than sewing thread. The workshops of St. Peter\'s (the Reverenda Fabbrica) and private ateliers like the Barberis and Castellani served a clientele that included the Tsarina of Russia and the Empress of the French. The micromosaic brooch was the era\'s photograph: an image of where you had been, carried home and worn as proof of cultivation. A gentleman who could not identify the buildings in a lady\'s mosaic brooch at a dinner party had failed the Grand Tour\'s real examination.',
          craft: 'Micromosaic is painting executed in glass. The mosaique — enamel glass pulled into rods (smalti) and drawn down until their cross-sections are under a millimetre — is cut with a file into tesserae, each one a brush-stroke of a colour. A landscape brooch of this quality contains between five and ten thousand tesserae, set into a bed of slow-setting mastic with tweezers under magnification. The sky is graduated through blues mixed in the rod itself; the Colosseum\'s ruined arches are individual specks of ochre and umber, each deliberately irregular to catch light like weathered stone. The gold mount is Etruscan-revival granulation — thousands of soldered gold grains — framing the scene like a classical tazza. No photograph of the period could compete with this fidelity; the mosaic is sharper than any daguerreotype.',
          legacy: 'The micromosaic brooch died twice: once when the Tour gave way to rail-package tourism, and again (as a collectible) at each depression. But its DNA is unbroken — the Italian micromosaic studios of Rome still operate for papal commissions, and the modern revival of "sprehensive glass" jewellery (and the entire genre of wearable landscape art) descends from these three-centimetre windows onto Rome. A collector today who wears a Roman ruin on her lapel is performing exactly the Grand Tour\'s gesture: the claim that she has seen, and therefore is.'
        }
      }
    ]
  },
  {
    id: 'edwardian',
    num: 'VI',
    name: 'Edwardian',
    en: 'La Belle Époque',
    years: '1901 — 1915',
    tag: 'Platinum Lace',
    desc: 'A decade of white jewels. Platinum, saw-pierced into lace and air, let garlands, laurels, and bows dance in constellations of diamonds — the last, most graceful echo of the old European ballroom before the guns of August.',
    essay: 'The Edwardian decade was jewellery\'s most refined paradox: the wealthiest, most over-dressed society in history chose jewels that looked as if they weighed nothing. The enabling material was platinum. Previously unworkable (its melting point defeated goldsmiths\' tools), platinum became handleable around 1900 with the oxyhydrogen torch, and it changed everything: a metal with the strength of steel could be drawn and sawn into threads and lace, so a "cloud" tiara could be built at a tenth of the weight of gold. The great houses — Cartier above all, but also Chaumet, Mellerio, and Garrard — developed the garland style: swags, ribbons, laurels, and bows executed in millegrain and diamond pavé, framed by the Edwardian court\'s last great pageant of ball gowns and presentations. This was jewellery engineered for a disappearing world: within fifteen years, the courts that wore it were dissolving, the men who wore the orders it celebrated were dead at the Marne, and the style itself — airy, white, aristocratic — passed into history as the last word of an old regime. The three works of this gallery are that regime\'s swan song: lace in platinum, a laurel crown, and a garland for a coronation.',
    items: [
      {
        id: 'e1',
        name: 'Lace Bow Brooch',
        date: 'c. 1905',
        origin: 'Paris',
        materials: ['Platinum', 'Old European-cut Diamonds', 'Millegrain'],
        oneLine: 'A fragment of ballroom light, pinned at the breast',
        model: 'bowBrooch',
        palette: { metal: '#e3e7ee', gem: '#f4f6ff', gem2: '#f4f6ff', accent: '#f7f9ff' },
        img: 'images/jpg/e1.jpg',
        story: {
          bg: 'The Edwardian "white jewellery" decade rested on two pillars — the new South African diamond mines (which by 1905 produced more stones in a year than all previous history) and platinum, which finally allowed those stones to be set in structures that vanished into their own sparkle. The bow was the era\'s favourite form: ribbons ran through the whole decorative vocabulary of the garland style, from the bodices of Worth gowns to the orders and sashes of court dress. A diamond bow brooch at the corsage was the standard ornament of the presentation court, the opera, and the wedding portrait; cartes-postales of actresses and princesses alike display it pinned slightly askew, at exactly the angle where candlelight catches it.',
          craft: 'The brooch is platinum, saw-pierced (a jewelry saw with a blade finer than a human hair) into open lacework, then finished with millegrain — a technique in which a tiny beaded border is rolled along every edge of the metal with a hand-turned wheel, catching light at thousands of miniature points. The diamonds are old European cuts, close-set with almost invisible platinum pegs so that the metal all but disappears: the effect contemporaries called "a jewel with no frame, only light." The bow\'s lobes are articulated on hidden hinges, so the whole trembles slightly — the direct descendant of the Baroque tremblant, rebuilt in a white metal and a modern city\'s electric light.',
          legacy: 'The garland style was the last European court idiom, and its makers knew it: when Cartier opened in London (1902) and New York (1909), they exported a style that had already outlived its social substrate. The millegrain-and-pavé bow resurfaced at every subsequent search for "timeless" bridal elegance, and the current revival of Edwardian-style platinum lace in high jewellery is the garland style\'s third or fourth life. The lace, once invented, proved stronger than the courts that wore it.'
        }
      },
      {
        id: 'e2',
        name: 'Laurel Wreath Tiara',
        date: 'c. 1908',
        origin: 'Paris',
        materials: ['Platinum', 'Diamonds', 'Natural Pearls'],
        oneLine: 'Coronation without weight',
        model: 'tiara',
        palette: { metal: '#e3e7ee', gem: '#f4f6ff', gem2: '#f2ead8', accent: '#f2ead8' },
        img: 'images/jpg/e2.jpg',
        story: {
          bg: 'The tiara was the Edwardian woman\'s entrance ticket: no married lady attended a court ball, an opera première, or a royal garden party without metal at her brow. But the era\'s tiaras were different in kind from those of their grandmothers — where the Georgian court had worn heavy gold diadems, the Edwardian ideal was the "tiara of no weight," a construction of platinum so light it could be forgotten during a waltz. The laurel wreath — the classical crown of victory and of emperors — was the period\'s most resonant motif, and it carried a knowing double meaning in an age when court dress still included the orders and coronets of a vanishing aristocracy. When Princess Margaret of Connaught married the Crown Prince of Sweden in 1905, she wore a laurel tiara of diamonds that the Swedish court still uses today.',
          craft: 'The wreath is built from platinum wire drawn to different gauges for branch and leaf-rib, with individual leaves saw-pierced, engraved with vein-lines, and millegrained along every edge. The leaves are hinged in groups to a main frame, so that the entire wreath flexes with the head — a hidden articulation that makes the diamond surface appear to move like foliage in wind. The central cluster is set en tremblant on a coiled spring, the last flowering of the Baroque tremblant principle in a white metal. The frame contains a second function: the arches detach, the mounts unscrew, and the leaves reassemble as a brooch and a pair of hair ornaments — the "converso" ideal pushed to its Edwardian limit.',
          legacy: 'The convertible laurel tiara is the ancestor of every modern "tiara in five settings" — a form that still dominates royal and high-jewellery commissions. Its deeper legacy is structural: after the Edwardian workshops proved platinum could be built like architecture, the twentieth century\'s greatest jewellery (from Art Deco clip-brooches to the clip of the Duchess of Windsor) assumed that metal could be as light as the designer pleased. The wreath that crowned an empire\'s last dance gave its engineers the password to the future.'
        }
      },
      {
        id: 'e3',
        name: 'Garland Necklace',
        date: 'c. 1902',
        origin: 'England',
        materials: ['Platinum', 'Diamonds', 'Pearls'],
        oneLine: 'A medal of light at a coronation collar',
        model: 'garlandNecklace',
        palette: { metal: '#e3e7ee', gem: '#f4f6ff', gem2: '#f2ead8', accent: '#f2ead8' },
        img: 'images/jpg/e3.jpg',
        story: {
          bg: 'The coronation of Edward VII (1902, postponed by his appendicitis to the August ceremony the world remembers) convened every surviving European court in one abbey, and it demanded jewels. The garland necklace — swags of diamonds and pearls, suspended like festival garlands between anchors of ribbon-bow — became the period\'s ceremonial neckwear of choice, appearing in the official court photographs of a dozen royal houses. Its meaning was precisely legible: garlands are the decoration of a triumph, a wedding, a peace. An era that chose to frame its queens\' necks in garlands was making a quiet statement about permanence — one that would be tested, and broken, twelve years later.',
          craft: 'The necklace is a textbook of platinum engineering. The swags are built on a foundation of platinum rod annealed and tapered, over which pavé-set diamond links are hung in catenary curves — the arch of a hanging chain, calculated not drawn. Each anchor point carries a bow of saw-pierced platinum with millegrain edges, and a natural pearl (pre-cultured, and therefore of a rarity modern jewellers can hardly imagine) hangs at the drop of each garland. The clasp is a concealed double-tongue box, and the necklace disassembles into a choker, two bracelets, and a brooch — the grand Edwardian purchase serving four social seasons.',
          legacy: 'The garland necklace marks the summit of pre-war European court jewellery, and its afterlife is a history of the twentieth century in miniature: several of the great garland parures were sold after 1918 by the deposed courts of Russia, Austria, and Germany, and now lie scattered across museum vitrines and auction catalogues — triumph garlands from houses that no longer triumph. When a modern house constructs a "swag necklace" for an exhibition, it is quoting a form whose original social meaning has entirely evaporated, leaving only the light.'
        }
      }
    ]
  },
  {
    id: 'artnouveau',
    num: 'VII',
    name: 'Art Nouveau',
    en: 'Jugendstil',
    years: '1890 — 1910',
    tag: 'The Poetry of Nature',
    desc: 'When jewellery ceased to be a heap of stones. Lalique caught dragonfly wings and dying orchids in plique-à-jour enamel, and the jewel became sculpture and poem at once — twenty short years, the most rebellious spring in the whole history of the craft.',
    essay: 'Art Nouveau was a revolt, and its battlefield was the jewel. A generation of trained painters and sculptors — René Lalique foremost, with Fouquet, Vever, and Gaillard — rejected what they saw as the arithmetical debauch of the diamond houses: jewels designed around the invoice value of their stones. Their counter-proposition was radical: a jewel is a work of art that happens to be worn. Its subject would be nature — but nature as Symbolism understood it, thorned and mortal: dragonflies, orchids, irises, serpents, the female face dissolving into stem and wing. Its materials scandalized the trade: horn (boiled, carved, and stained), plique-à-jour enamel with no backing (a window of pure colour), moonstone and glass and baroque pearl, used in defiance of carat value. The Salon audiences were divided between derision and awe; the dustiest jewellers predicted bankruptcy; and the style swept the 1900 Paris Exposition Universelle, winning Lalique the Légion d\'honneur and the trade a new definition of itself. Art Nouveau lasted barely two decades, but it permanently cracked the distinction between jewellery and sculpture. The three works of this gallery are the manifesto in miniature: a mythology of flight, a botany of mortality, and a swan that is really a study of elegance in exile.',
    items: [
      {
        id: 'a1',
        name: 'Dragonfly Woman Corsage Ornament',
        date: 'c. 1898',
        origin: 'Paris',
        materials: ['Gold', 'Plique-à-jour Enamel', 'Moonstone'],
        oneLine: 'The value of a jewel lies in its art, not its carats',
        model: 'dragonfly',
        palette: { metal: '#d9a441', gem: '#cfe8e0', gem2: '#7fd4c1', accent: '#f0e6d2', wing: '#8fd8c8', wing2: '#f2c179' },
        img: 'images/jpg/a1.jpg',
        story: {
          bg: 'Around 1898, René Lalique produced a series of corsage ornaments that merged the dragonfly, the female body, and classical mythology into a single creature — half nymph, half insect, wholly unsettling to the trade. The dragonfly woman descended from the Symbolist painters\' femmes-fleurs and from a fin-de-siècle fascination with metamorphosis (Ovid was the era\'s bedside reading); but no painter had dared to make the hybrid three-dimensional and then sell it. Contemporary critics literally ran out of vocabulary: the Journal des Débats called it "a sculpture which has somehow learned to be worn," and the traditional jewellers of the Place Vendôme reportedly refused to exhibit beside it. The actress Sarah Bernhardt — the era\'s great patron of scandalous beauty — wore Lalique\'s insect-women on stage and off, and the alliance of actress and goldsmith made the style famous on two continents.',
          craft: 'The wings are plique-à-jour ("light of day") enamel — the most technically demanding enamelling process, in which molten glass is suspended in gold cells with no backing at all, like the leading of a stained-glass window. There is no margin for error: a cell under-fired collapses, an over-fired cell boils, and a single failed cell can sacrifice a wing after weeks of work. The colour gradient — green through gold into rose — is achieved by layering different glass opacities, so the wing is translucent and changes completely when light passes through it versus when it reflects. The head is a moonstone, chosen for its adularescent glow (the moving sheen of moonlight) rather than for value; the body is gold chased to the softness of skin. Nothing about the piece asks what it weighs in carats — a question Lalique considered vulgar.',
          legacy: 'The dragonfly woman ended the era in which a jewel\'s price could be computed from its stones. Every subsequent jewellery movement that valued design above material — from Art Deco\'s geometric wit to the modern "artist jeweller" — stands on the ground Lalique broke in 1898. Museums now exhibit his corsage ornaments in vitrines beside the sculpture of Rodin, which is precisely the elevation he intended; the trade, grudgingly, has followed.'
        }
      },
      {
        id: 'a2',
        name: 'Orchid Hair Comb',
        date: 'c. 1903',
        origin: 'France',
        materials: ['Horn', 'Gold', 'Enamel', 'Diamonds'],
        oneLine: 'A botany lesson, worn in the hair',
        model: 'orchidComb',
        palette: { metal: '#d9a441', gem: '#d98fb8', gem2: '#8f5fd6', accent: '#f4f6ff' },
        img: 'images/jpg/a2.jpg',
        story: {
          bg: 'Art Nouveau embraced decay as no style before it: the wilting orchid, the thorned iris, the overripe poppy. Lalique produced orchid jewellery in entire herbaria — budding, blooming, and dying flowers, sometimes in the same piece — and the choice was philosophical. The Symbolists had inherited from Baudelaire the conviction that beauty includes its own extinction, and the orchid, that erotic parasite of the greenhouse, was the era\'s perfect emblem: beautiful, unnatural, and doomed by its own perfection. When the combs were shown at the 1900 Exposition Universelle, one critic observed that Lalique had "made jewellery that wilts, and thereby outlived the fresh flower beside it." A woman who wore a dying orchid in her chignon was delivering a small, perfectly coded lecture on mortality to the ballroom.',
          craft: 'The petals are carved from horn — specifically, boiled and pressed horn, which can be thinned to translucency and stained with aniline dyes. Lalique\'s workshop had learned the technique from the knife-handle and comb industries of Oyonnax, and raised it to fine art: the petal edges are planed down until they transmit light like skin, and the surface is engraved with real botanic detail — the nectar spur, the labellum\'s ridges. Enamel is applied in graded washes from deep violet into blush, fired at temperatures low enough not to warp the horn (a firing schedule the workshop guarded as a trade secret). The diamond dewdrops — three or four, never more — are set at the flower\'s heart with a restraint that would have been unthinkable in a diamond house, and the comb teeth are gold, so that the "flower" appears to grow directly from the wearer\'s hair.',
          legacy: 'Horn jewellery never recovered its status after 1910 — the material\'s very vocabulary (plant, animal, mortality) belonged to the movement, not the substance. But the idea of the "botanically true jewel" — flowers modelled from dissection rather than from pattern books — permanently changed jewellery design, and the revivals of horn, of lacquer, and of stained translucent materials in modern high jewellery are all footnotes to Lalique\'s orchids. The lesson: a material is only humble until an artist picks it up.'
        }
      },
      {
        id: 'a3',
        name: 'Swan Pendant',
        date: 'c. 1904',
        origin: 'France',
        materials: ['Gold', 'Baroque Pearl', 'Enamel'],
        oneLine: 'Nature\'s own unfinished sentence, completed in gold',
        model: 'swanPendant',
        palette: { metal: '#d9a441', gem: '#f2ead8', gem2: '#9cc8e8', accent: '#f2ead8' },
        img: 'images/jpg/a3.jpg',
        story: {
          bg: 'The swan was Art Nouveau\'s sacred bird — graceful, proud, and, in the Symbolist reading, doomed to solitude: Leda\'s ravisher, Wagner\'s Lohengrin, the dying swan of the ballet created in 1905. The nouveau jewellers loved it because the swan posed the movement\'s central technical question perfectly: how should gold behave when nature has already built half the animal? The baroque pearl — asymmetric, unrepeatable, formed by a mollusc with no aesthetic intention — was the answer waiting to be found. Lalique and his contemporaries collected baroque pearls the way sculptors collect found stones, holding each one to the light and asking what creature was already inside. The swan pendant is the mature statement of that philosophy: the jeweller as collaborator, not conqueror.',
          craft: 'The principle is the one the Japanese call obeisance to the material: the baroque pearl is left untouched, its natural bulge serving as the swan\'s body, its nacre already doing the work of feathers. The goldsmith\'s contribution is the neck and wings — chased in gold with individual feather-tracery that thickens toward the wing-tips, and modelled with a curve that resolves the pearl\'s asymmetry into intention. The neck\'s S-curve is not decorative: it is a structural counterweight that balances the drop-pearl hanging below, so the pendant hangs perfectly vertical. A single small drop pearl terminates the composition, catching light exactly as a water-droplet would — the "unfinished sentence" that the movement believed nature always leaves for the artist.',
          legacy: 'The swan pendant states the doctrine that later jewellers would call "found form" — the admission that the material is a partner. Its descendants include every modern baroque-pearl jewel (the genre has never left since), the biomorphic work of the postwar goldsmiths, and the entire contemporary practice of designing around an irregular stone rather than cutting it into obedience. When a jeweller today refuses to cut a one-of-a-kind pearl and instead builds the setting around its accidents, she is executing, in modern terms, the swan.'
        }
      }
    ]
  },
  {
    id: 'artdeco',
    num: 'VIII',
    name: 'Art Deco',
    en: 'Style Moderne',
    years: '1920 — 1939',
    tag: 'The Rhythm of the Machine',
    desc: 'The rhythm of the machine age. The 1925 Paris Exposition proclaimed geometry\'s victory: baguette diamonds, onyx, and coral composing black-and-white urban rhythms — the Jazz Age\'s confidence, glittering along platinum\'s straight lines.',
    essay: 'Art Deco was born in the wreckage of the old order and raised on new machines. Its christening came at the 1925 Exposition Internationale des Arts Décoratifs in Paris (the exhibition that gave the style its retroactive name), and its patron class was new:film stars, aviation heroes, the wives of financiers who had shorted the pre-war world. Where the Edwardians had wanted jewels that vanished into light, the Deco woman wanted jewels that looked engineered — built from baguette-cut diamonds, calibre-cut sapphires, and polished onyx into stepped forms borrowed from skyscrapers, ocean liners, and the cover graphics of jazz scores. The technical revolution was the baguette cut and the calibré cut — stones cut to the designer\'s specification rather than the cutter\'s convenience, which meant, for the first time in history, that a jewel could be drawn on paper in every detail before a single stone was cut. Cartier, Van Cleef & Arpels, Mauboussin, and Tiffany raced to out-geometrize each other; the "white on white" platinum-diamond aesthetic collided with explosions of coral, jade, lapis, and onyx arriving from the newly opened Orient and Egypt (Tutankhamun, 1922, detonated a colour revolution). Art Deco ended as a commercial style with the Depression, but its taste — the conviction that jewellery is design, and design is the arrangement of abstract form — has been the default of modern jewellery ever since. The gallery\'s three works give the style\'s three voices: the sunrise, the metropolis, and the black-and-white keyboard of jazz.',
    items: [
      {
        id: 'd1',
        name: 'Sunburst Brooch',
        date: 'c. 1925',
        origin: 'Paris',
        materials: ['Platinum', 'Baguette & Round Diamonds', 'Coral'],
        oneLine: 'The graphic that named a century of cities',
        model: 'sunburstBrooch',
        palette: { metal: '#e3e7ee', gem: '#f4f6ff', gem2: '#ff6a4d', accent: '#f4f6ff' },
        img: 'images/jpg/d1.jpg',
        story: {
          bg: 'The rising sun was Art Deco\'s crest: it appeared on the posters of the 1925 Exposition, on the grilles of the SS Normandie, on the lobby ceilings of every cinema built between the wars. Its meaning was the decade\'s self-image — a new day breaking after the darkness of the war, powered by electricity, cinema, and the linear certainty of the machine. A sunburst brooch worn at the shoulder in 1925 was not merely ornament; it was a political temperature reading. The jewellery houses produced sunbursts by the score (Cartier\'s "soleils levants" were photographed on half the crowned heads of Europe), but the brooch\'s deeper life was on the street: the form migrated into dress clips, cigarette cases, watch dials — the first jewellery genre to colonize every object a modern woman carried.',
          craft: 'The brooch is built on a radial platinum chassis of graduated baguette diamonds, each ray machined-flat and millegrained along its spine, the stones set in a single plane — deliberately rejecting the Edwardian tremble in favour of the machine\'s steadiness. The round diamonds at each ray\'s terminus are bezel-set in platinum discs, so the silhouette reads as pure geometry at ten paces. The centre is a ring of coral — pink to red Mediterranean coral, chosen for the exact chromatic shock of warm against cold, the same opposition the Deco theatre posters were printing that season. The back is as finished as the front, because Deco jewels were designed to be seen from all angles — the age of the dance floor and the automobile had no patience for a jewel with a bad side.',
          legacy: 'The sunburst is the most-quoted image in twentieth-century design: it became the Radio City Music Hall marquee, the MGM logo\'s framing rays, and the default motif of every "retro-futurist" revival since. In jewellery, the Deco sunburst has never been absent from the catalogs — every auction season turns up sunray clips and clips-brooches, and the contemporary houses\' high-jewelry sunbursts are essentially the 1925 original with better stones. The graphic that named the machine age turned out to have an indefinitely long day.'
        }
      },
      {
        id: 'd2',
        name: 'Geometric Platinum Bracelet',
        date: 'c. 1930',
        origin: 'United States',
        materials: ['Platinum', 'Baguette Diamonds', 'Calibré Sapphires'],
        oneLine: '"Design conquers materials" — the modern manifesto',
        model: 'decoBracelet',
        palette: { metal: '#e3e7ee', gem: '#f4f6ff', gem2: '#2b58d8', accent: '#f4f6ff' },
        img: 'images/jpg/d2.jpg',
        story: {
          bg: 'The jazz-age bracelet had a job description: survive the Charleston. The flat, rigid, geometric bangle that emerged around 1930 was designed for women who danced, drove, smoked at dinner, and typed — its low profile and hidden hinges were responses to actual physical modernity. But its deeper revolution was conceptual. The baguette-cut diamond — a rectangular stone cut to standardized proportions — allowed a bracelet to be composed like sheet music: repeating bars of stone, modulations of calibre-cut sapphire, rhythm changes marked in platinum. For the first time, the cutter worked for the designer rather than the reverse; a jewel could be fully specified on drawing paper, and the stones cut to order. The trade understood immediately what had happened: "design conquers material" — the end of the era in which a jewel was whatever the stones allowed.',
          craft: 'The bracelet is a platinum box-structure, milled and hand-finished to engineering tolerances, with channels cut for the baguettes in continuous runs — each stone seated on a milled shoulder, its girdle flush with the surface, so the top of the bracelet is geometrically continuous. The square calibré sapphires (each cut to the exact same millimetre dimension, at a cost that made calibré work the most expensive setting per carat in the trade) mark the rhythm in primary blue. The hinge is a concealed piano hinge; the clasp a double figure-eight safety. The underside, polished to a mirror, is as considered as the top — a requirement of the American market, where bracelets were inspected by women who drove their own cars and knew what a well-made machine felt like.',
          legacy: 'The calibre-set geometric bracelet is the direct ancestor of every modern "line bracelet" and of the entire vocabulary of channel-setting that dominates commercial jewellery today — the baguette channel, the invisible setting, the flush-set square stone are all 1930 engineering, standardized and democratized. When a modern jeweller says "channel-set band," she is quoting a jazz-age bangle. Design did conquer material, permanently, and this bracelet is the treaty.'
        }
      },
      {
        id: 'd3',
        name: 'Black and White Pendant Earrings',
        date: 'c. 1928',
        origin: 'France',
        materials: ['Platinum', 'Diamonds', 'Onyx'],
        oneLine: 'Even the half that does not sparkle speaks',
        model: 'bwEarrings',
        palette: { metal: '#e3e7ee', gem: '#f4f6ff', gem2: '#17161c', accent: '#f4f6ff' },
        img: 'images/jpg/d3.jpg',
        story: {
          bg: 'Art Deco\'s sharpest insight was chromatic: black is not the absence of jewellery, it is jewellery. The pairing of polished black onyx with white diamonds — the "noir et blanc" that Chanel had already made the signature of the modern wardrobe — gave jewellers the high-contrast graphic language of the cinema screen itself. The black-and-white earring appeared at the exact moment film stars\' faces were first seen at monumental scale, and its logic is cinematic: what reads at fifty feet is not sparkle but pattern. A pair of onyx-and-diamond pendants framing a pale face under dark hair was, in 1928, the most modern image a ballroom could contain — Josephine Baker wore them, as did every actress who wanted to be photographed in half-shadow.',
          craft: 'The earrings are composed in counterpoint: blocks of polished onyx (cut with a flawless mirror finish, a lapidary feat on a brittle stone) alternate with bars of channel-set diamonds, so the two materials answer each other in strict alternation — the visual equivalent of jazz syncopation. The onyx is mounted in platinum with mitred corners, machine-milled for perfect joints, and the diamond bars are set in invisible channels with no visible metal between the stones. The pendant drops from a hinged surmount, weighted so the earring hangs dead straight and swings only on the vertical axis — a small piece of engineering that makes the geometry legible even in motion.',
          legacy: 'The noir-et-blanc earring has never once left production: it is the little black dress of jewellery, renewed by every generation that rediscovers graphic contrast. Its largest legacy, though, is conceptual — it legitimized non-precious, non-sparkling material (onyx, and later coral, jade, lacquer, wood, ebony) as the equal of diamond in high jewellery. Every modern designer who builds a jewel around material contrast rather than carat weight is working in the shadow of these two small black rectangles. The half that does not sparkle turned out to be the more influential half.'
        }
      }
    ]
  }
];

// ---------- Retrieval helpers ----------
export function findPeriod(id) {
  return PERIODS.find(p => p.id === id) || null;
}

export function findItem(itemId) {
  for (const p of PERIODS) {
    const it = p.items.find(x => x.id === itemId);
    if (it) return { period: p, item: it, index: p.items.indexOf(it) };
  }
  return null;
}

export function itemNo(period, index) {
  return `MVJE · ${period.num} - ${String(index + 1).padStart(2, '0')}`;
}
