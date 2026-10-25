# NextAI Arrow Puzzle — Separated Game Modules Collection (`CONVERT/Games`)

This directory satisfies **Task Requirement #9** (`Tạo thư mục Games riêng và tách riêng các game của ứng dụng này vào các thư mục riêng trong đó`) and connects directly to **Task Requirement #10** ([`CONVERT/WebGame/index.html`](../WebGame/index.html)).

## Directory Catalog (11 Modules)

| # | Folder | Module ID | Description | Levels |
|---|---|---|---|---|
| 1 | [`01_core_campaign_1055`](./01_core_campaign_1055/README.md) | `campaign` | Core 1,055-level campaign decoded from `arrowsdata.dat` | 1,055 |
| 2 | [`02_portals_maze`](./02_portals_maze/README.md) | `portals` | Spatial teleportation `Portal_In` → `Portal_Out` boards | 150 |
| 3 | [`03_stop_points_relay`](./03_stop_points_relay/README.md) | `stop_points` | Two-phase tactical `StopPointData` anchor boards | 150 |
| 4 | [`04_binded_arrows_twin`](./04_binded_arrows_twin/README.md) | `binded_arrows` | Synchronized twin arrow pairs (`BindedArrowsController`) | 150 |
| 5 | [`05_two_sided_arrows`](./05_two_sided_arrows/README.md) | `two_sided` | Bidirectional midpoint-split arrows (`TwoSidedArrows`) | 120 |
| 6 | [`06_daily_challenge_calendar`](./06_daily_challenge_calendar/README.md) | `daily_challenge` | 31-day monthly calendar + Bronze/Silver/Gold/Diamond Cups | 365 |
| 7 | [`07_global_tournaments`](./07_global_tournaments/README.md) | `tournaments` | 50-player Sapphire League Star Rush bracket | 200 |
| 8 | [`08_liveops_map_simple_dice`](./08_liveops_map_simple_dice/README.md) | `dice_expedition` | 35-tile isometric Dice Expedition board metagame | 35 |
| 9 | [`09_liveops_postcard_studio`](./09_liveops_postcard_studio/README.md) | `postcard_studio` | 4-stage seasonal Postcard Album collection studio | 24 |
| 10 | [`10_awards_trophy_hall`](./10_awards_trophy_hall/README.md) | `awards_hall` | Trophy Hall & Spatial IQ progression tracker | 100 |
| 11 | [`11_themes_and_ab_lab`](./11_themes_and_ab_lab/README.md) | `ab_lab` | 954 A/B levels (`ab_levels2_data_new.dat`) & live Mesh Shader Lab | 954 |
