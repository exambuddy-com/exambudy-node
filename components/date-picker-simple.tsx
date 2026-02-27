"use client"

import * as React from "react"
import { format, parseISO } from "date-fns"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

type DatePickerSimpleProps = {
  id: string
  label: string
  value?: string
  onChange: (value: string) => void
  error?: string
  required?: boolean
  placeholder?: string
}

function DatePickerSimple({
  id,
  label,
  value,
  onChange,
  error,
  required = false,
  placeholder = "Pick a date",
}: DatePickerSimpleProps) {
  const selectedDate = value ? parseISO(value) : undefined

  return (
    <Field>
      <FieldLabel htmlFor={id}>
        {label} {required && <span className="text-destructive">*</span>}
      </FieldLabel>
      <FieldContent>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id={id}
              className={`justify-start font-normal ${
                selectedDate ? "" : "text-muted-foreground"
              }`}
              aria-invalid={!!error}
            >
              {selectedDate ? format(selectedDate, "PPP") : placeholder}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                if (!date) return
                onChange(format(date, "yyyy-MM-dd"))
              }}
              defaultMonth={selectedDate}
            />
          </PopoverContent>
        </Popover>
        <FieldError errors={error ? [{ message: error }] : undefined} />
      </FieldContent>
    </Field>
  )
}

export { DatePickerSimple }
