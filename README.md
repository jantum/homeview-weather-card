# HomeView Weather Card

A wall-panel weather card for Home Assistant: large current conditions on a sky gradient that follows the weather and time of day, with an hourly **Conditions** panel.

- Current temperature, condition and today's high/low
- Hourly forecast with three tabs: **Temperature**, **Precipitation**, **Outlook**
- Optional barometric outlook (e.g. Zambretti/Sager sensors) in the Outlook tab
- Own clock in the top right corner
- Compact mode for screensavers (e.g. WallPanel)
- No dependencies, no build step, German and English labels

All icons and backgrounds are original drawings made for this card. Not affiliated with Apple.

## Installation (HACS / Marketplace)

1. Marketplace → ⋮ → *Custom repositories* → `https://github.com/jantum/homeview-weather-card`, type **Dashboard**
2. Install **HomeView Weather Card**
3. Reload the browser

## Configuration

```yaml
type: custom:homeview-weather-card
entity: weather.forecast_home          # required, weather entity with hourly/daily forecast
name: Berlin                           # optional, defaults to the entity name ('' hides it)
sun_entity: sun.sun                    # optional, used for day/night
show_time: true                        # optional
hourly_count: 6                        # optional
compact: false                         # optional, hides the Conditions panel
default_tab: temp                      # optional: temp | rain | outlook
precipitation_probability_entity: sensor.weather_station_precipitation_probability   # optional
outlook:                               # optional, enables the Outlook tab
  - entity: sensor.weather_station_zambretti_forecast_6h
    label: 6 Std
  - entity: sensor.weather_station_zambretti_forecast_12h
    label: 12 Std
  - entity: sensor.weather_station_zambretti_forecast_24h
    label: 24 Std
outlook_text_entity: sensor.weather_station_sager_forecast   # optional, shown below the outlook
```

The card fills the height of its container, so it works well in grid layouts (e.g. `layout-card`) or sections with a fixed row count.

## License

MIT, see [LICENSE](LICENSE).
