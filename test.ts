// Compile-time and pure tests for the water sensor extension. Reading the
// sensor requires the physical module, so only the pin routing, level
// conversion, and wet/dry decision are covered here. `pxt test` compiles
// this file but does not execute it; the assertions run when the file is
// run in the simulator or on a micro:bit.

control.assert(UNBdevWaterSensor.pinFor(UNBdevWaterSensor.Terminal.P0) == AnalogPin.P0,
    "Water P0 route")
control.assert(UNBdevWaterSensor.pinFor(UNBdevWaterSensor.Terminal.P1) == AnalogPin.P1,
    "Water P1 route")
control.assert(UNBdevWaterSensor.pinFor(UNBdevWaterSensor.Terminal.P2) == AnalogPin.P2,
    "Water P2 route")

// Level: 0 % at the dry reading, 100 % at the wet reading, clamped outside.
const DRY = UNBdevWaterSensor.DEFAULT_DRY_READING
const WET = UNBdevWaterSensor.DEFAULT_WET_READING
control.assert(UNBdevWaterSensor.levelFromReading(DRY, DRY, WET) == 0, "Water level dry")
control.assert(UNBdevWaterSensor.levelFromReading(WET, DRY, WET) == 100, "Water level wet")
control.assert(UNBdevWaterSensor.levelFromReading(310, DRY, WET) == 50, "Water level half")
control.assert(UNBdevWaterSensor.levelFromReading(0, DRY, WET) == 0, "Water level below dry")
control.assert(UNBdevWaterSensor.levelFromReading(1023, DRY, WET) == 100, "Water level above wet")
// A sensor whose reading falls with water still maps dry to 0 % and wet to 100 %.
control.assert(UNBdevWaterSensor.levelFromReading(800, 800, 200) == 0, "Water inverted dry")
control.assert(UNBdevWaterSensor.levelFromReading(200, 800, 200) == 100, "Water inverted wet")
// Equal calibration readings must not divide by zero.
control.assert(UNBdevWaterSensor.levelFromReading(100, 300, 300) == 0, "Water equal calibration low")
control.assert(UNBdevWaterSensor.levelFromReading(300, 300, 300) == 100, "Water equal calibration high")

// Wet/dry: becomes wet above the threshold, dry only below threshold - HYSTERESIS.
const T = UNBdevWaterSensor.DEFAULT_WET_THRESHOLD
const H = UNBdevWaterSensor.HYSTERESIS
control.assert(!UNBdevWaterSensor.nextWetState(false, T, T), "Water at threshold stays dry")
control.assert(UNBdevWaterSensor.nextWetState(false, T + 1, T), "Water above threshold is wet")
control.assert(UNBdevWaterSensor.nextWetState(true, T - 1, T), "Water inside band stays wet")
control.assert(UNBdevWaterSensor.nextWetState(true, T - H, T), "Water at band edge stays wet")
control.assert(!UNBdevWaterSensor.nextWetState(true, T - H - 1, T), "Water below band is dry")

// Compile the public API without performing hardware I/O.
if (false) {
    const waterSensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
    waterSensor.calibrate(20, 600)
    waterSensor.setThreshold(300)
    waterSensor.setSamples(5)
    waterSensor.onWaterState(UNBdevWaterSensor.WaterState.Wet, function () {
        music.playTone(Note.C5, music.beat(BeatFraction.Eighth))
    })
    waterSensor.onWaterState(UNBdevWaterSensor.WaterState.Dry, function () {
        basic.clearScreen()
    })
    const raw = waterSensor.reading()
    const level = waterSensor.level()
    if (waterSensor.isWet()) basic.showIcon(IconNames.Umbrella)
    basic.showNumber(raw + level)
}
