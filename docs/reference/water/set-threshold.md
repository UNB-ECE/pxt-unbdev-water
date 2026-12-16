# Count as wet above

Set the water level above which the water sensor counts as wet.

```sig
UNBdevWater.createWaterSensor(UNBdevWater.Terminal.P2).setThreshold(50)
```

## Parameters

* **threshold**: a **water level** from 0 to 100 %. Default **50**.
  Values outside that range are ignored.

## Usage notes

The limit is a percentage of the calibrated range from **set dry and wet
readings**, the same number **water level** shows. It controls **is
waterSensor wet?** and the **on waterSensor getting wet / drying out** events.

| What happens | Change |
|---|---|
| Says wet too early (a splash or a damp sensor) | **Raise** the limit. |
| Says wet too late (well in the water and still dry) | **Lower** the limit. |
| Never goes back to dry | The sensor is still damp: dry it, or raise the limit. |

A wet sensor becomes dry again when the level falls more than 5 % below the
limit. With a limit below 5 % it becomes dry at a level of 0 %.

## Example

React to a few drops of water.

```blocks
let waterSensor = UNBdevWater.createWaterSensor(UNBdevWater.Terminal.P2)
waterSensor.setThreshold(20)
waterSensor.onWaterState(UNBdevWater.WaterState.Wet, function () {
    basic.showIcon(IconNames.Umbrella)
})
waterSensor.onWaterState(UNBdevWater.WaterState.Dry, function () {
    basic.clearScreen()
})
```

## See also

**is waterSensor wet?**, **on waterSensor getting wet / drying out**, **water level**, **set dry and wet readings**

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
