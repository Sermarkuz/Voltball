# Voltball 3D

Sport futuristico 5 contro 5 con squadre di cyborg. Alterna il gioco in campo alla gestione di un club e di una nazionale.

## Avvio

Scarica ed estrai il progetto. Nella cartella di `index.html`, con Python 3 installato, esegui

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Apri [Voltball in locale](http://127.0.0.1:8000). Il gioco è un sito statico e include immagini, bandiere e caratteri. Si può pubblicare anche con GitHub Pages dalla radice di `main`.

## Comandi

| Azione | Tastiera | Xbox | PlayStation |
| --- | --- | --- | --- |
| Movimento e mira | WASD o frecce | Levetta sinistra | Levetta sinistra |
| Tiro o contrasto | Spazio | A | ✕ |
| Passaggio o cambio | X | X | □ |
| Scatto | Maiusc | RT | R2 |
| Pausa | Esc | Menu | Options |

Su touchscreen usa i comandi sul campo. Per il joypad usa un browser compatibile su localhost o HTTPS e premi un pulsante per attivarlo.

## Carriera e stagioni

Scegli un club e una nazionale, definisci gli obiettivi e organizza le amichevoli. Puoi giocare oppure simulare gli incontri. Nella modalità ibrida valgono 3 punti il gol, 5 il tiro da lontano e 6 la meta.

In **Carriera → Salvataggi → Archivio stagioni** puoi creare copie manuali, scaricarle e riprenderle. Il passaggio alla stagione successiva archivia automaticamente quella conclusa. Anche il ripristino conserva una copia della carriera in corso.

I salvataggi restano nel browser e sono separati per sito e dispositivo. Per trasferirli scarica il file JSON dalla vecchia installazione e scegli **Importa file** nella nuova. Mantieni una copia esterna prima di cancellare i dati del browser.

Le informazioni sui caratteri sono nella cartella `fonts`. Per le bandiere consulta [flags/NOTICE.txt](flags/NOTICE.txt).
