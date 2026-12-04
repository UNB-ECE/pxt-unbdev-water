# Count as wet above

Set the raw reading above which the water sensor counts as wet.

```sig
UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2).setThreshold(300)
```

## Parameters

* **threshold**: a raw **raw reading** from 0 to 1023. Default **300**.
  Values outside that range are ignored.

## Usage notes

The threshold is a raw reading, not a percentage. It controls **is sensor wet?** and
the **on sensor getting wet / drying out** events; it does not change **water level**.

Pick a number halfway between your dry and wet readings. For a sensor that
reads 40 dry and 500 in water: (40 + 500) ÷ 2 = **270**.

| What happens | Change |
|---|---|
| Says wet too early (a splash or a damp sensor) | **Raise** the threshold. |
| Says wet too late (well in the water and still dry) | **Lower** the threshold. |
| Never goes back to dry | The sensor is still damp: dry it, or raise the threshold. |

A wet sensor becomes dry again when the reading falls more than 20 below the
threshold. With a threshold below 20 it becomes dry at a reading of 0.

## Example

React to a few drops of water.

```blocks
let sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
sensor.setThreshold(150)
sensor.onWaterState(UNBdevWaterSensor.WaterState.Wet, function () {
    basic.showIcon(IconNames.Umbrella)
})
sensor.onWaterState(UNBdevWaterSensor.WaterState.Dry, function () {
    basic.clearScreen()
})
```

## See also

**is sensor wet?**, **on sensor getting wet / drying out**, **raw reading**, **set dry and wet readings**

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
