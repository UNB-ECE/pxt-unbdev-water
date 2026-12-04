/**
 * Resistive water-level sensor on an UNBdev.board pin terminal.
 *
 * The sensor is the common three-wire module with exposed parallel traces and
 * S / + / - pins. Its S wire is an analog voltage that rises as more of the
 * traces are under water, so the module is read with the micro:bit's own ADC
 * on the P0, P1, or P2 terminal. No Click socket or routed controller
 * transport is involved.
 *
 * Power the sensor from the board's 3.3V terminal, not +5V, so S never goes
 * above the micro:bit pin's 3.3 V limit.
 *
 * The default calibration comes from the ENGG 1102 water sensor test program.
 * Physical behavior remains pending verification against the board; see
 * docs/water-sensor.md for the acceptance gate.
 */
//% color=#1E88E5 icon="" block="UNBdev.board Water Sensor"
//% weight=370
//% groups='["Read", "Events", "Setup"]'
namespace UNBdevWaterSensor {
    /** UNBdev.board pin terminals that can read an analog voltage. */
    export enum Terminal {
        //% block="P0"
        P0 = 0,
        //% block="P1"
        P1 = 1,
        //% block="P2"
        P2 = 2
    }

    /** Whether the sensor is reporting water. */
    export enum WaterState {
        //% block="getting wet"
        Wet = 1,
        //% block="drying out"
        Dry = 0
    }

    /** Raw reading with the sensor dry, from the ENGG 1102 test program. */
    export const DEFAULT_DRY_READING = 20
    /** Raw reading with the sensor in water up to its line. */
    export const DEFAULT_WET_READING = 600
    /** Readings above this count as wet. */
    export const DEFAULT_WET_THRESHOLD = 300
    /** Readings averaged per measurement, to smooth out noise. */
    export const DEFAULT_SAMPLES = 5
    /**
     * A wet sensor must fall this far below the threshold before it counts
     * as dry again, so a reading that sits on the threshold does not fire the
     * wet and dry events over and over.
     */
    export const HYSTERESIS = 20

    const MAX_READING = 1023
    const MAX_SAMPLES = 20
    const SAMPLE_GAP_MS = 5
    const POLL_INTERVAL_MS = 100

    /** Map a pin terminal to the micro:bit analog pin. */
    //% blockHidden=true
    export function pinFor(terminal: Terminal): AnalogPin {
        if (terminal == Terminal.P0) return AnalogPin.P0
        if (terminal == Terminal.P1) return AnalogPin.P1
        return AnalogPin.P2
    }

    /**
     * Convert a raw reading to a 0-100 % level between the dry and wet
     * calibration readings. Readings outside the calibration are clamped.
     */
    //% blockHidden=true
    export function levelFromReading(reading: number, dryReading: number, wetReading: number): number {
        if (wetReading == dryReading) return reading >= wetReading ? 100 : 0
        const percent = Math.round((reading - dryReading) * 100 / (wetReading - dryReading))
        return Math.constrain(percent, 0, 100)
    }

    /**
     * The wet/dry state after a new reading. A dry sensor becomes wet above
     * the threshold; a wet sensor becomes dry below threshold - HYSTERESIS.
     * With a threshold below HYSTERESIS that point would be below 0, which no
     * reading can reach, so a wet sensor would never become dry again: it
     * then becomes dry at a reading of 0.
     */
    //% blockHidden=true
    export function nextWetState(wasWet: boolean, reading: number, threshold: number): boolean {
        if (wasWet) return reading >= Math.max(threshold - HYSTERESIS, 1)
        return reading > threshold
    }

    /**
     * One water sensor on a selected UNBdev.board pin terminal.
     *
     * Create it with `createWaterSensor`. Each read takes several samples and
     * averages them; the calibration and wet threshold belong to this
     * instance.
     */
    export class WaterSensor {
        private pin: AnalogPin
        private dryReading = DEFAULT_DRY_READING
        private wetReading = DEFAULT_WET_READING
        private threshold = DEFAULT_WET_THRESHOLD
        private samples = DEFAULT_SAMPLES
        private wet = false
        private polling = false
        private onWetHandler: () => void = null
        private onDryHandler: () => void = null

        constructor(terminal: Terminal) {
            this.pin = pinFor(terminal)
        }

        /** Read the averaged raw sensor value, 0 (dry) to 1023. */
        //% blockId=unbdev_water_reading
        //% block="$this raw reading"
        //% this.shadow=variables_get this.defl=sensor
        //% group="Read"
        //% weight=90
        //% help=github:unbdev-water/docs/reference/water-sensor/reading
        reading(): number {
            let total = 0
            for (let i = 0; i < this.samples; i++) {
                if (i > 0) basic.pause(SAMPLE_GAP_MS)
                total += pins.analogReadPin(this.pin)
            }
            const value = Math.idiv(total, this.samples)
            this.updateState(value)
            return value
        }

        /** Read the water level as a percentage of the calibrated range. */
        //% blockId=unbdev_water_level
        //% block="$this water level (\\%)"
        //% this.shadow=variables_get this.defl=sensor
        //% group="Read"
        //% weight=85
        //% help=github:unbdev-water/docs/reference/water-sensor/level
        level(): number {
            return levelFromReading(this.reading(), this.dryReading, this.wetReading)
        }

        /** Check whether the sensor is reporting water. */
        //% blockId=unbdev_water_is_wet
        //% block="is $this wet?"
        //% this.shadow=variables_get this.defl=sensor
        //% group="Read"
        //% weight=80
        //% help=github:unbdev-water/docs/reference/water-sensor/is-wet
        isWet(): boolean {
            this.reading()
            return this.wet
        }

        /** Run code when the sensor becomes wet or dry. */
        // afterOnStart: MakeCode otherwise emits event blocks before "on
        // start", so the handler would be registered on a sensor variable
        // that is still null and the program would stop with an error.
        //% blockId=unbdev_water_on_state
        //% block="on $this $state"
        //% this.shadow=variables_get this.defl=sensor
        //% afterOnStart=true
        //% group="Events"
        //% weight=70
        //% help=github:unbdev-water/docs/reference/water-sensor/on-state
        onWaterState(state: WaterState, handler: () => void): void {
            if (state == WaterState.Wet) {
                this.onWetHandler = handler
            } else {
                this.onDryHandler = handler
            }
            this.startPolling()
        }

        /** Set the raw readings that mean dry (0 %) and fully wet (100 %). */
        //% blockId=unbdev_water_calibrate
        //% block="set $this dry reading to $dry and wet reading to $wet"
        //% this.shadow=variables_get this.defl=sensor
        //% dry.min=0 dry.max=1023 dry.defl=20
        //% wet.min=0 wet.max=1023 wet.defl=600
        //% group="Setup"
        //% weight=40
        //% help=github:unbdev-water/docs/reference/water-sensor/calibrate
        calibrate(dry: number, wet: number): void {
            if (dry < 0 || dry > MAX_READING || wet < 0 || wet > MAX_READING) return
            if (dry == wet) return
            this.dryReading = dry
            this.wetReading = wet
        }

        /** Set the raw reading above which the sensor counts as wet. */
        //% blockId=unbdev_water_set_threshold
        //% block="count $this as wet above $threshold"
        //% this.shadow=variables_get this.defl=sensor
        //% threshold.min=0 threshold.max=1023 threshold.defl=300
        //% group="Setup"
        //% weight=30
        //% help=github:unbdev-water/docs/reference/water-sensor/set-threshold
        setThreshold(threshold: number): void {
            if (threshold < 0 || threshold > MAX_READING) return
            this.threshold = threshold
        }

        /** Set how many samples each reading averages. */
        //% blockId=unbdev_water_set_samples
        //% block="set $this smoothing to $count readings"
        //% this.shadow=variables_get this.defl=sensor
        //% count.min=1 count.max=20 count.defl=5
        //% advanced=true
        //% weight=20
        //% help=github:unbdev-water/docs/reference/water-sensor/set-samples
        setSamples(count: number): void {
            this.samples = Math.constrain(Math.round(count), 1, MAX_SAMPLES)
        }

        // Every reading goes through here, so the events fire whether the
        // change was seen by the background poll or by a block in the
        // program.
        private updateState(value: number): void {
            const nowWet = nextWetState(this.wet, value, this.threshold)
            if (nowWet == this.wet) return
            this.wet = nowWet
            const handler = nowWet ? this.onWetHandler : this.onDryHandler
            if (handler) control.inBackground(handler)
        }

        private startPolling(): void {
            if (this.polling) return
            this.polling = true
            const sensor = this
            control.inBackground(function () {
                while (true) {
                    sensor.reading()
                    basic.pause(POLL_INTERVAL_MS)
                }
            })
        }
    }

    /** Create a water sensor on a UNBdev.board pin terminal. */
    //% blockId=unbdev_water_create
    //% block="UNBdev.board water sensor on $terminal"
    //% terminal.defl=UNBdevWaterSensor.Terminal.P2
    //% blockSetVariable="sensor"
    //% group="Read"
    //% weight=100
    //% help=github:unbdev-water/docs/reference/water-sensor/create
    export function createWaterSensor(terminal: Terminal): WaterSensor {
        return new WaterSensor(terminal)
    }
}
