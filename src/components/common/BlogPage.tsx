import { useI18n } from '../../i18n';

export function BlogPage({ onBack }: { onBack: () => void }) {
  const { t } = useI18n();

  return (
    <div className="blog-page surface-card" style={{ padding: '1.5rem', maxWidth: '820px', margin: '0 auto' }}>
      <button type="button" className="car-back-btn" onClick={onBack}>
        ← {t('back')}
      </button>
      <h2 style={{ marginTop: '1rem', marginBottom: '1.2rem' }}>{t('blogArticleTitle')}</h2>

      <div style={{ lineHeight: 1.7, color: 'var(--color-text)' }}>
        <p>
          V moderných elektromobiloch sa dnes používajú dve najrozšírenejšie chémie lítium-iónových
          batérií: LFP (LiFePO₄ – lítium-železo-fosfát) a NMC (LiNiMnCoO₂ – nikel-mangán-kobalt). LFP je
          lacnejšia, bezpečnejšia a má dlhšiu životnosť. NMC uloží viac energie do menšej hmotnosti a
          objemu.
        </p>

        <h3 style={{ marginTop: '1.8rem', marginBottom: '0.8rem' }}>Hlavné rozdiely</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ textAlign: 'left', padding: '0.6rem', fontWeight: 600 }}>Vlastnosť</th>
                <th style={{ textAlign: 'left', padding: '0.6rem', fontWeight: 600 }}>LFP</th>
                <th style={{ textAlign: 'left', padding: '0.6rem', fontWeight: 600 }}>NMC</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Energetická hustota (hmotnostná)</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Nižšia, približne 120–160 Wh/kg na úrovni zostavy; batéria musí byť pre rovnaký dojazd väčšia a ťažšia</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Vyššia, približne 160–220 Wh/kg na úrovni zostavy</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Energetická hustota (objemová)</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Približne 250–350 Wh/l</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Približne 350–500 Wh/l</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Bezpečnosť</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Lepšia tepelná stabilita s menším rizikom tepelného úniku*</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>V moderných riešeniach bezpečné a spĺňa bezpečnostné normy, ale potrebuje dôkladný tepelný manažment</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Životnosť</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Približne 3 000 až 10 000+ nabíjacích cyklov</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Približne 1 000 až 2 500 nabíjacích cyklov</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Cena</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Lacnejšie na kWh</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Drahšie na kWh</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Kľúčové materiály</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Železo a fosfát – žiadny nikel ani kobalt</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Nikel, mangán a kobalt</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Nabíjacie zvyky</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Toleruje časté nabíjanie na 100 %</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Najlepšie držať okolo 80 % pri každodennom používaní</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Chladné počasie</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Nabíja pomalšie a dojazd klesne</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Zvláda chlad lepšie, ale veľmi záleží na konštrukcii zostavy</td>
              </tr>
              <tr>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Typické použitie</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Základné a masové elektromobily, domáce úložiská</td>
                <td style={{ padding: '0.6rem', verticalAlign: 'top' }}>Modely s dlhým dojazdom a prémiové elektromobily</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: '0.85rem', marginTop: '0.8rem', color: 'var(--color-text-muted)' }}>
          *Tepelný únik (angl. thermal runaway) je nekontrolované zvyšovanie teploty článku.
        </p>
        <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--color-text-muted)' }}>
          Údaje na úrovni zostavy (angl. pack) sú nižšie ako údaje samotných článkov, pretože zostava
          obsahuje aj kryt, chladenie, elektroniku a konštrukciu. Technológia „cell-to-pack" (CTP, CATL
          od roku 2019) zefektívňuje využitie priestoru v zostave – napríklad batéria CATL Qilin dosahuje
          približne 160 Wh/kg vo verzii LFP a až 255 Wh/kg vo verzii NMC.
        </p>

        <h3 style={{ marginTop: '1.8rem', marginBottom: '0.8rem' }}>Fyzická veľkosť pre 75 kWh</h3>
        <p>Pri predpoklade typickej objemovej hustoty moderných automobilových batériových zostáv:</p>
        <div style={{ overflowX: 'auto', marginTop: '0.6rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ textAlign: 'left', padding: '0.6rem' }}>Typ batérie</th>
                <th style={{ textAlign: 'left', padding: '0.6rem' }}>Predpokladaná hustota zostavy</th>
                <th style={{ textAlign: 'left', padding: '0.6rem' }}>Približný objem</th>
                <th style={{ textAlign: 'left', padding: '0.6rem' }}>Približná hmotnosť</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.6rem' }}>LFP, konvenčný pack</td>
                <td style={{ padding: '0.6rem' }}>280 Wh/l, 135 Wh/kg</td>
                <td style={{ padding: '0.6rem' }}>268 l</td>
                <td style={{ padding: '0.6rem' }}>556 kg</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.6rem' }}>LFP, cell-to-pack</td>
                <td style={{ padding: '0.6rem' }}>330 Wh/l, 155 Wh/kg</td>
                <td style={{ padding: '0.6rem' }}>227 l</td>
                <td style={{ padding: '0.6rem' }}>484 kg</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.6rem' }}>NMC, konvenčný pack</td>
                <td style={{ padding: '0.6rem' }}>400 Wh/l, 175 Wh/kg</td>
                <td style={{ padding: '0.6rem' }}>188 l</td>
                <td style={{ padding: '0.6rem' }}>429 kg</td>
              </tr>
              <tr>
                <td style={{ padding: '0.6rem' }}>NMC, vysokohustotný pack</td>
                <td style={{ padding: '0.6rem' }}>480 Wh/l, 210 Wh/kg</td>
                <td style={{ padding: '0.6rem' }}>156 l</td>
                <td style={{ padding: '0.6rem' }}>357 kg</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: '0.8rem' }}>
          Pre rovnakú kapacitu 75 kWh teda zostava LFP potrebuje približne 230 až 270 litrov a 480 až 560
          kg, zatiaľ čo zostava NMC približne 155 až 190 litrov a 360 až 430 kg. Batéria NMC zaberá zhruba
          o 25–40 % menší objem a je o 20–35 % ľahšia než konvenčná zostava LFP.
        </p>
        <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--color-text-muted)' }}>
          Hodnoty objemu a hmotnosti vyplývajú z výpočtu z hustôt zostáv uvedených vyššie – nie sú to
          oficiálne údaje výrobcov.
        </p>

        <h3 style={{ marginTop: '1.8rem', marginBottom: '0.8rem' }}>Koľko kilometrov je 3 000 až 10 000 cyklov?</h3>
        <p>
          Jeden plný cyklus pri batérii s kapacitou 60 kWh znamená spotrebovanie 60 kWh energie – či už
          naraz, alebo rozdelené na viacero čiastočných vybíjaní. Pri typickej spotrebe elektromobilu
          okolo 17 kWh/100 km zodpovedá jeden plný cyklus približne 350 km.
        </p>
        <div style={{ overflowX: 'auto', marginTop: '0.6rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ textAlign: 'left', padding: '0.6rem' }}>Počet cyklov</th>
                <th style={{ textAlign: 'left', padding: '0.6rem' }}>Vzdialenosť (približne 350 km/cyklus)</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.6rem' }}>1 000 (spodná hranica NMC)</td>
                <td style={{ padding: '0.6rem' }}>asi 350 000 km</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.6rem' }}>2 500 (horná hranica NMC)</td>
                <td style={{ padding: '0.6rem' }}>asi 875 000 km</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.6rem' }}>3 000 (spodná hranica LFP)</td>
                <td style={{ padding: '0.6rem' }}>asi 1 050 000 km</td>
              </tr>
              <tr>
                <td style={{ padding: '0.6rem' }}>10 000 (najlepší prípad LFP)</td>
                <td style={{ padding: '0.6rem' }}>asi 3 500 000 km</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: '0.8rem' }}>
          Pri LFP batérii s kapacitou 60 kWh to na papieri znamená 1 až 3,5 milióna kilometrov.
        </p>

        <h3 style={{ marginTop: '1.8rem', marginBottom: '0.8rem' }}>Znamená to, že po 10 000 cykloch batéria skončí?</h3>
        <p>
          Nie. Toto číslo zvyčajne znamená, že využiteľná kapacita klesla na 80 % pôvodnej kapacity – pri
          60 kWh batérii je to približne 48 kWh (60 × 0,8). Batéria bude stále fungovať, len s menším
          dojazdom. Horné hodnoty (napr. 10 000 cyklov) navyše pochádzajú prevažne z laboratórnych
          podmienok alebo stacionárnych úložísk, preto je rozumné brať ich ako horizont, nie ako
          garanciu.
        </p>
        <p style={{ marginTop: '0.8rem' }}>
          Treba si uvedomiť aj to, že životnosť batérie znižuje samotný čas (tzv. kalendárne starnutie),
          najmä pri pôsobení tepla. Auto pravdepodobne dosiahne vek 15–20 rokov skôr, než najazdí
          milión kilometrov – ako hrubé pravidlo sa po tomto veku počíta približne s 80 % SOH (State of
          Health) batérie. Pri takom nájazde navyše skôr zlyhajú iné súčasti – ložiská, motor, elektronika
          či karoséria – než samotná batéria.
        </p>

        <h3 style={{ marginTop: '1.8rem', marginBottom: '0.8rem' }}>Druhý život batérie</h3>
        <p>
          Aj pri spodnej hranici životnosti LFP (asi 1 milión km) môže mať batéria po skončení životnosti
          auta využiteľnú kapacitu. Niektoré elektromobily ju vedia využiť na napájanie spotrebičov
          (V2L) alebo domu (V2H), prípadne na dodávku energie do siete (V2G). Funkciu však musí
          podporovať konkrétne auto aj nabíjačka a môže ovplyvniť záruku batérie, preto je potrebné
          overiť si to u výrobcu.
        </p>

        <h3 style={{ marginTop: '1.8rem', marginBottom: '0.8rem' }}>Nabíjanie a údržba</h3>
        <p>
          Napäťová krivka LFP batérie je veľmi plochá: napätie článku je takmer po celý čas okolo 3,2 V a
          výraznejšie sa mení až pri úplnom nabití či vybití. Preto sa z napätia ťažko odhaduje stav
          nabitia (SOC – State of Charge) a niektorí výrobcovia odporúčajú pravidelne, napríklad raz
          týždenne, nabiť batériu na 100 %, aby sa systém na správu batérie (BMS) mohol prekalibrovať.
          Pri NMC napätie plynulo klesá s vybíjaním, takže stav nabitia sa odhaduje ľahšie.
        </p>
        <p style={{ marginTop: '0.8rem' }}>
          Pri oboch chémiách platí, že batériu nie je vhodné dlhodobo nechávať úplne nabitú ani takmer
          vybitú (pod približne 20 %), pretože to môže urýchliť pokles kapacity. BMS zároveň chráni
          batériu pred nebezpečným prebitím a hlbokým vybitím. Presné odporúčania vždy určuje
          výrobca konkrétneho auta.
        </p>

        <h3 style={{ marginTop: '1.8rem', marginBottom: '0.8rem' }}>Kobaltový problém</h3>
        <p>
          Kobalt je kľúčovou súčasťou batérií NMC a približne tri štvrtiny svetových dodávok pochádzajú
          z Konžskej demokratickej republiky. Časť ťažby tvoria ručne kopané, tzv. neformálne (artisanal)
          bane, kde vyšetrovania dokumentovali nebezpečné podmienky a detskú prácu; opisuje ich
          napríklad kniha Siddhartha Karu Cobalt Red: How the Blood of the Congo Powers Our Lives. Podiel
          týchto baní je sporný (odhady sa pohybujú od menej ako 2 % do 30 % produkcie KDR). Batérie
          LFP kobalt neobsahujú, no nie sú úplne bez environmentálnych a sociálnych dopadov.
        </p>

        <h3 style={{ marginTop: '1.8rem', marginBottom: '0.8rem' }}>Poznámky</h3>
        <ul style={{ margin: '0.5rem 0 1rem', paddingLeft: '1.2rem' }}>
          <li>CTM (Cell to Module), CTP (Cell to Pack), CTC (Cell to Chassis) / CTB (Cell to Body): čím viac
          sa vynecháva medzistupeň, tým menej konštrukčného materiálu, nižšia hmotnosť a objem
          a vyššia účinnosť. Články sú však menej chránené a izolované.</li>
        </ul>

        <h3 style={{ marginTop: '1.8rem', marginBottom: '0.8rem' }}>Zdroje</h3>
        <ul style={{ margin: '0.5rem 0', paddingLeft: '1.2rem', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
          <li>Prehľady chémií LFP vs NMC (battery.mba, batterydesign.net, ionetic.com, ewayenergy.com, motorwatt.com)</li>
          <li>electrive.com – CATL Qilin (apríl 2026)</li>
          <li>Reuters (13. 11. 2025) – kobalt v KDR; University of Nottingham, Blood Batteries (2025); Cobalt Institute; WEF (2020)</li>
        </ul>
      </div>
    </div>
  );
}
