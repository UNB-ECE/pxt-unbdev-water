// Compile-time and pure tests for the water sensor extension. Reading the
// sensor requires the physical module, so only the pin routing, level
// conversion, and wet/dry decision are covered here. `pxt test` compiles
// this file but does not execute it; `node scripts/run-asserts.cjs` runs the
// assertions (CI does both).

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

// Level rounds to the nearest whole percent.
control.assert(UNBdevWaterSensor.levelFromReading(165, DRY, WET) == 25, "Water level quarter")
control.assert(UNBdevWaterSensor.levelFromReading(23, DRY, WET) == 1, "Water level rounds up")
control.assert(UNBdevWaterSensor.levelFromReading(22, DRY, WET) == 0, "Water level rounds down")

// A threshold below the hysteresis band must still let a wet sensor dry out.
control.assert(UNBdevWaterSensor.nextWetState(false, 1, 0), "Water threshold 0 wet")
control.assert(!UNBdevWaterSensor.nextWetState(true, 0, 0), "Water threshold 0 dries at 0")
control.assert(UNBdevWaterSensor.nextWetState(true, 1, 10), "Water threshold 10 stays wet")
control.assert(!UNBdevWaterSensor.nextWetState(true, 0, 10), "Water threshold 10 dries at 0")
// A threshold of 1023 can never be exceeded, so the sensor never reads wet.
control.assert(!UNBdevWaterSensor.nextWetState(false, 1023, 1023), "Water threshold 1023 never wet")

// A noisy signal around the threshold changes state only twice: wet once at
// 305, dry once at 279. Without the band it would change six times.
const noisy = [290, 305, 299, 301, 285, 302, 281, 279, 290, 299]
let wet = false
let changes = 0
for (const r of noisy) {
    const next = UNBdevWaterSensor.nextWetState(wet, r, T)
    if (next != wet) changes++
    wet = next
}
control.assert(changes == 2, "Water noisy signal changes twice")
control.assert(!wet, "Water noisy signal ends dry")

// Compile the public API without performing hardware I/O.
if (false) {
    const sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
    sensor.calibrate(20, 600)
    sensor.setThreshold(300)
    sensor.setSamples(5)
    sensor.onWaterState(UNBdevWaterSensor.WaterState.Wet, function () {
        music.playTone(Note.C5, music.beat(BeatFraction.Eighth))
    })
    sensor.onWaterState(UNBdevWaterSensor.WaterState.Dry, function () {
        basic.clearScreen()
    })
    const raw = sensor.reading()
    const level = sensor.level()
    if (sensor.isWet()) basic.showIcon(IconNames.Umbrella)
    basic.showNumber(raw + level)
}
