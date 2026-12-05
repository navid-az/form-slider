"use client";

import { useMemo } from "react";
import { Controller, useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "@/components/ui/toast";

import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
    FieldSet,
    FieldLegend,
} from "@/components/ui/field";
import {
    Select,
    SelectTrigger,
    SelectContent,
    SelectItem,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Popover, PopoverTrigger, PopoverContent } from "./ui/popover";
import { Button } from "./ui/button";
import { Calendar } from "./ui/calendar";
import {
    Slider,
    SliderSection,
    SliderStep,
    SliderHeader,
    SliderBody,
    SliderFooter,
    SliderTitle,
    SliderNavigator,
} from "@/components/Slider";
import { useSlider } from "@/app/stores/slider";
import { format, parseISO } from "date-fns";
import {
    Droplets,
    Toilet,
    ShowerHead,
    Flame,
    Wrench,
    Waves,
    Search,
    AlertTriangle,
    Clock,
    CalendarDays,
    Home,
    Building2,
    PlusCircle,
    CalendarIcon
} from "lucide-react";

// --------------------------------------------------
// Schema
// --------------------------------------------------

const plumbingRequestSchema = z.object({
    service_type: z.enum([
        "leak_repair",
        "drain_cleaning",
        "toilet_repair",
        "water_heater",
        "fixture_installation",
        "pipe_repair",
        "inspection",
        "other",
    ]).nullable().refine((value) => value !== null, {
        message: "Please select the type of plumbing service.",
    }),

    property_type: z.enum(["residential", "commercial"]).nullable().refine((value) => value !== null, {
        message: "Please select a property type.",
    }),

    issue_location: z.enum([
        "kitchen",
        "bathroom",
        "laundry",
        "basement",
        "outdoors",
        "multiple",
        "other",
    ]).nullable().refine((value) => value !== null, {
        message: "Please select where the issue is located.",
    }),

    urgency: z.enum([
        "emergency",
        "today",
        "next_few_days",
        "flexible",
    ]).nullable().refine((value) => value !== null, {
        message: "Please select how soon you need service.",
    }),

    preferred_date: z.string(),

    customer_name: z.string().trim()
        .min(2, "Please enter your full name.")
        .max(100, "Your name must be 100 characters or fewer."),

    phone: z.string().trim()
        .min(7, "Please enter a valid phone number.")
        .max(20, "Please enter a valid phone number.")
        .regex(/^[+\d][\d\s()-]*$/, "Please enter a valid phone number."),

    service_address: z.string().trim()
        .min(5, "Please enter the service address.")
        .max(200, "The address must be 200 characters or fewer."),

    postal_code: z.string().trim()
        .min(3, "Please enter a valid ZIP or postal code.")
        .max(15, "Please enter a valid ZIP or postal code."),

    notes: z.string().max(700, "Notes must be 700 characters or fewer."),
});

type PlumbingRequestValues = z.infer<typeof plumbingRequestSchema>;

// --------------------------------------------------
// Form defaults
// --------------------------------------------------

const defaultValues: PlumbingRequestValues = {
    service_type: null,
    property_type: null,
    issue_location: null,
    urgency: null,
    preferred_date: "",
    customer_name: "",
    phone: "",
    service_address: "",
    postal_code: "",
    notes: "",
};

// --------------------------------------------------
// Options
// --------------------------------------------------

const services = [
    {
        value: "leak_repair",
        label: "Leak repair",
        description: "Leaking pipes, faucets, or water lines",
        icon: Droplets,
    },
    {
        value: "drain_cleaning",
        label: "Drain cleaning",
        description: "Blocked sinks, showers, or drains",
        icon: Waves,
    },
    {
        value: "toilet_repair",
        label: "Toilet repair",
        description: "Clogged, leaking, or running toilets",
        icon: Toilet,
    },
    {
        value: "water_heater",
        label: "Water heater",
        description: "Repair, replacement, or installation",
        icon: Flame,
    },
    {
        value: "fixture_installation",
        label: "Fixture installation",
        description: "Faucets, sinks, showers, and fittings",
        icon: ShowerHead,
    },
    {
        value: "pipe_repair",
        label: "Pipe repair",
        description: "Damaged, burst, or corroded pipes",
        icon: Wrench,
    },
    {
        value: "inspection",
        label: "Inspection",
        description: "Plumbing inspection or maintenance",
        icon: Search,
    },
    {
        value: "other",
        label: "Other plumbing work",
        description: "Something else? Tell us about it",
        icon: PlusCircle,
    },
] as const;

const propertyTypes = [
    {
        value: "residential",
        label: "Residential",
        description: "House, apartment, or condo",
        icon: Home,
    },
    {
        value: "commercial",
        label: "Commercial",
        description: "Office, shop, or other business",
        icon: Building2,
    },
] as const;

const issueLocations = [
    { value: "kitchen", label: "Kitchen" },
    { value: "bathroom", label: "Bathroom" },
    { value: "laundry", label: "Laundry room" },
    { value: "basement", label: "Basement / utility room" },
    { value: "outdoors", label: "Outside the property" },
    { value: "multiple", label: "Multiple areas" },
    { value: "other", label: "Other" },
] as const;

const urgencyOptions = [
    {
        value: "emergency",
        label: "Emergency",
        description: "Active flooding, burst pipe, or major leak",
        icon: AlertTriangle,
    },
    {
        value: "today",
        label: "As soon as possible",
        description: "I'd like someone to visit today",
        icon: Clock,
    },
    {
        value: "next_few_days",
        label: "Within a few days",
        description: "It's not urgent, but shouldn't wait long",
        icon: CalendarDays,
    },
    {
        value: "flexible",
        label: "I'm flexible",
        description: "Schedule a convenient time with me",
        icon: CalendarDays,
    },
] as const;

// --------------------------------------------------
// Component
// --------------------------------------------------

export function PlumbingRequestForm() {
    const form = useForm<PlumbingRequestValues>({
        resolver: zodResolver(plumbingRequestSchema),
        defaultValues,
        mode: "onTouched",
    });

    const onSubmit = (values: PlumbingRequestValues) => {
        // Demonstration only. No API or database request.
        console.log("Plumbing service request:", values);

        const service = services.find(
            (item) => item.value === values.service_type
        );

        toast.add({
            type: "success",
            description: `Your ${service?.label.toLowerCase()} request is ready for our team to review.`,
        });
    };

    const onError = (
        errors: Partial<
            Record<keyof PlumbingRequestValues, { message?: string }>
        >
    ) => {
        console.error("Plumbing request validation failed:", errors);

        toast.add({
            type: "error",
            description: "Some fields need your attention before you can continue.",
        });
    };

    const sections: SliderSection[] = [
        {
            id: "service",
            title: "Service",
            steps: [
                {
                    id: "service_type",
                    subtitle: "What plumbing service do you need?",
                    show: true,
                    fields: ["service_type"],
                    autoAdvance: true,
                    component: (
                        <SliderStep stepId="service_type" className="flex flex-col gap-5">
                            <Controller
                                control={form.control}
                                name="service_type"
                                render={({ field, fieldState }) => (
                                    <FieldSet data-invalid={fieldState.invalid}>
                                        <FieldLegend>Choose a service</FieldLegend>
                                        <FieldDescription>
                                            Select the plumbing service you need.
                                        </FieldDescription>

                                        <RadioGroup
                                            name={field.name}
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                                        >
                                            {services.map((service) => {
                                                const Icon = service.icon;

                                                return (
                                                    <Field
                                                        key={service.value}
                                                        orientation="horizontal"
                                                        data-invalid={fieldState.invalid}
                                                        className="relative rounded-xl border p-4 transition-colors has-[:checked]:border-blue-500 has-[:checked]:bg-blue-500/5 hover:bg-muted/50"
                                                    >
                                                        <div className="grid flex-1 gap-1">
                                                            <div className="flex items-center gap-2">
                                                                <Icon className="size-4" aria-hidden="true" />
                                                                <FieldLabel
                                                                    htmlFor={`service-${service.value}`}
                                                                    className="cursor-pointer"
                                                                >
                                                                    {service.label}
                                                                </FieldLabel>
                                                            </div>

                                                            <FieldDescription>
                                                                {service.description}
                                                            </FieldDescription>
                                                        </div>

                                                        <RadioGroupItem
                                                            id={`service-${service.value}`}
                                                            value={service.value}
                                                            aria-invalid={fieldState.invalid}
                                                        />

                                                        <label
                                                            htmlFor={`service-${service.value}`}
                                                            aria-hidden="true"
                                                            className="absolute inset-0 cursor-pointer rounded-xl"
                                                        />
                                                    </Field>
                                                );
                                            })}
                                        </RadioGroup>

                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </FieldSet>
                                )}
                            />
                        </SliderStep>
                    ),
                },
                {
                    id: "property_type",
                    subtitle: "What type of property needs service?",
                    show: true,
                    fields: ["property_type"],
                    autoAdvance: true,
                    component: (
                        <SliderStep stepId="property_type" className="flex flex-col gap-5">
                            <Controller
                                control={form.control}
                                name="property_type"
                                render={({ field, fieldState }) => (
                                    <FieldSet data-invalid={fieldState.invalid}>
                                        <FieldLegend>Choose your property type</FieldLegend>
                                        <FieldDescription>
                                            Let us know where the plumbing work is needed.
                                        </FieldDescription>

                                        <RadioGroup
                                            name={field.name}
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            className="grid grid-cols-1 gap-3"
                                        >
                                            {propertyTypes.map((property) => (
                                                <Field
                                                    key={property.value}
                                                    orientation="horizontal"
                                                    data-invalid={fieldState.invalid}
                                                    className="rounded-xl border transition-colors has-[:checked]:border-blue-500 has-[:checked]:bg-blue-500/5 hover:bg-muted/50"
                                                >
                                                    <FieldLabel
                                                        htmlFor={`property-${property.value}`}
                                                        className="flex w-full cursor-pointer items-center gap-4 p-4"
                                                    >
                                                        <RadioGroupItem
                                                            id={`property-${property.value}`}
                                                            value={property.value}
                                                            aria-invalid={fieldState.invalid}
                                                        />

                                                        <div className="grid flex-1 gap-1">
                                                            <span className="font-medium">
                                                                {property.label}
                                                            </span>
                                                            <FieldDescription>
                                                                {property.description}
                                                            </FieldDescription>
                                                        </div>
                                                    </FieldLabel>
                                                </Field>
                                            ))}
                                        </RadioGroup>

                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </FieldSet>
                                )}
                            />
                        </SliderStep>
                    ),
                },
                {
                    id: "issue_location",
                    subtitle: "Where is the plumbing issue located?",
                    show: true,
                    fields: ["issue_location"],
                    component: (
                        <SliderStep stepId="issue_location" className="flex flex-col gap-5">
                            <Controller
                                control={form.control}
                                name="issue_location"
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor={field.name}>
                                            Issue location
                                        </FieldLabel>

                                        <Select
                                            name={field.name}
                                            value={field.value}
                                            onValueChange={field.onChange}
                                        >
                                            <SelectTrigger
                                                id={field.name}
                                                aria-invalid={fieldState.invalid}
                                                className="h-12! w-full"
                                            >
                                                <SelectValue placeholder="Select an area" />
                                            </SelectTrigger>

                                            <SelectContent>
                                                {issueLocations.map((location) => (
                                                    <SelectItem
                                                        className="h-12!"
                                                        key={location.value}
                                                        value={location.value}
                                                    >
                                                        {location.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        <FieldDescription>
                                            Select the area where the plumbing issue is happening.
                                        </FieldDescription>

                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </Field>
                                )}
                            />
                        </SliderStep>
                    ),
                },
            ],
        },
        {
            id: "schedule",
            title: "Schedule",
            steps: [
                {
                    id: "schedule_details",
                    subtitle: "When do you need a plumber?",
                    show: true,
                    fields: ["urgency", "preferred_date"],
                    component: (
                        <SliderStep
                            stepId="schedule_details"
                            className="flex flex-col gap-6"
                        >
                            <Controller
                                control={form.control}
                                name="urgency"
                                render={({ field, fieldState }) => (
                                    <FieldSet data-invalid={fieldState.invalid}>
                                        <FieldLegend>How soon do you need service?</FieldLegend>
                                        <FieldDescription>
                                            Select the timeframe that works best for you.
                                        </FieldDescription>

                                        <RadioGroup
                                            name={field.name}
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            className="grid grid-cols-1 gap-3"
                                        >
                                            {urgencyOptions.map((option) => (
                                                <Field
                                                    key={option.value}
                                                    orientation="horizontal"
                                                    data-invalid={fieldState.invalid}
                                                    className="rounded-xl border transition-colors has-[:checked]:border-blue-500 has-[:checked]:bg-blue-500/5 hover:bg-muted/50"
                                                >
                                                    <FieldLabel
                                                        htmlFor={`urgency-${option.value}`}
                                                        className="flex w-full cursor-pointer items-center gap-4 p-4"
                                                    >
                                                        <RadioGroupItem
                                                            id={`urgency-${option.value}`}
                                                            value={option.value}
                                                            aria-invalid={fieldState.invalid}
                                                        />

                                                        <div className="grid flex-1 gap-1">
                                                            <span className="font-medium">
                                                                {option.label}
                                                            </span>
                                                            <FieldDescription>
                                                                {option.description}
                                                            </FieldDescription>
                                                        </div>
                                                    </FieldLabel>
                                                </Field>
                                            ))}
                                        </RadioGroup>

                                        {field.value === "emergency" && (
                                            <FieldDescription className="flex gap-4 items-center border-yellow-800 border bg-yellow-50 text-yellow-800 p-4 rounded-xl">
                                                <AlertTriangle></AlertTriangle>
                                                If water is actively flooding your property, turn off the main water supply if it is safe to do so and contact us directly. This form is not monitored as an emergency service.
                                            </FieldDescription>
                                        )}

                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </FieldSet>
                                )}
                            />

                            <Controller
                                control={form.control}
                                name="preferred_date"
                                render={({ field }) => {
                                    const selectedDate = field.value
                                        ? parseISO(field.value)
                                        : undefined;

                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>
                                                Preferred date (optional)
                                            </FieldLabel>

                                            <Popover>
                                                <PopoverTrigger
                                                    render={
                                                        <Button
                                                            id={field.name}
                                                            type="button"
                                                            variant="outline"
                                                            data-empty={!selectedDate}
                                                            aria-describedby={`${field.name}-description`}
                                                            className="h-12 w-full justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
                                                        />
                                                    }
                                                >
                                                    <CalendarIcon />
                                                    {selectedDate ? (
                                                        format(selectedDate, "PPP")
                                                    ) : (
                                                        <span>Select a preferred date</span>
                                                    )}
                                                </PopoverTrigger>

                                                <PopoverContent className="w-auto p-0" align="start">
                                                    <Calendar
                                                        mode="single"
                                                        selected={selectedDate}
                                                        onSelect={(date) => {
                                                            field.onChange(
                                                                date ? format(date, "yyyy-MM-dd") : ""
                                                            );
                                                        }}
                                                        disabled={{ before: new Date() }}
                                                        captionLayout="dropdown"
                                                        startMonth={new Date()}
                                                        endMonth={
                                                            new Date(
                                                                new Date().getFullYear() + 2,
                                                                11,
                                                                31
                                                            )
                                                        }
                                                        autoFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>

                                            <FieldDescription id={`${field.name}-description`}>
                                                Choose a preferred date up to two years ahead. Actual service availability is not checked in this demo.
                                            </FieldDescription>
                                        </Field>
                                    );
                                }}
                            />
                        </SliderStep>
                    ),
                },
            ],
        },
        {
            id: "customer_details",
            title: "Contact details",
            steps: [
                {
                    id: "customer_contact",
                    subtitle: "Who should we contact about your service request?",
                    show: true,
                    fields: ["customer_name", "phone", "service_address", "postal_code"],
                    component: (
                        <SliderStep stepId="customer_contact" className="flex flex-col gap-5">
                            <Controller
                                control={form.control}
                                name="customer_name"
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor={field.name}>
                                            Full name
                                        </FieldLabel>
                                        <Input
                                            {...field}
                                            id={field.name}
                                            placeholder="e.g. Alex Morgan"
                                            autoComplete="name"
                                            aria-invalid={fieldState.invalid}
                                            className="h-12"
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                control={form.control}
                                name="phone"
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor={field.name}>
                                            Phone number
                                        </FieldLabel>
                                        <Input
                                            {...field}
                                            id={field.name}
                                            type="tel"
                                            placeholder="e.g. +1 555 123 4567"
                                            autoComplete="tel"
                                            aria-invalid={fieldState.invalid}
                                            className="h-12"
                                        />
                                        <FieldDescription>
                                            We'll use this number to follow up on your service request.
                                        </FieldDescription>
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                control={form.control}
                                name="service_address"
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor={field.name}>
                                            Service address
                                        </FieldLabel>
                                        <Input
                                            {...field}
                                            id={field.name}
                                            placeholder="Street address, apartment or unit"
                                            autoComplete="street-address"
                                            aria-invalid={fieldState.invalid}
                                            className="h-12"
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                control={form.control}
                                name="postal_code"
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor={field.name}>
                                            ZIP / postal code
                                        </FieldLabel>
                                        <Input
                                            {...field}
                                            id={field.name}
                                            placeholder="e.g. 90210"
                                            autoComplete="postal-code"
                                            aria-invalid={fieldState.invalid}
                                            className="h-12"
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </Field>
                                )}
                            />
                        </SliderStep>
                    ),
                },
                {
                    id: "additional_notes",
                    subtitle: "Is there anything else our plumbing team should know?",
                    show: true,
                    fields: ["notes"],
                    optional: true,
                    component: (
                        <SliderStep stepId="additional_notes" className="flex flex-col gap-5">
                            <Controller
                                control={form.control}
                                name="notes"
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor={field.name}>
                                            Additional notes (optional)
                                        </FieldLabel>
                                        <Textarea
                                            {...field}
                                            id={field.name}
                                            placeholder="Describe the issue, when it started, or any details that could help our plumber prepare..."
                                            aria-invalid={fieldState.invalid}
                                            className="min-h-36 resize-y"
                                        />
                                        <FieldDescription>
                                            Include any relevant details, symptoms, or access instructions.
                                        </FieldDescription>
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </Field>
                                )}
                            />
                        </SliderStep>
                    ),
                },
            ],
        },
    ];

    const watchedValues = form.watch();

    const validSections = useMemo(() => {
        return sections
            .map((section) => ({
                ...section,
                steps: section.steps.filter((step) => step.show),
            }))
            .filter((section) => section.steps.length > 0);
    }, [watchedValues]);

    const { sectionIndex, stepIndex, direction } = useSlider();

    const activeSection = validSections[sectionIndex];
    const activeStep = activeSection?.steps[stepIndex];

    if (!activeStep) return null;

    const variants = {
        enter: (direction: number) => ({
            x: direction > 0 ? 200 : -200,
            opacity: 0,
        }),
        center: {
            x: 0,
            opacity: 1,
        },
        exit: (direction: number) => ({
            x: direction > 0 ? -200 : 200,
            opacity: 0,
        }),
    };

    return (
        <FormProvider {...form}>
            <form
                name="plumbing-request-form"
                onSubmit={form.handleSubmit(onSubmit, onError)}
                noValidate
                className="mx-auto w-full max-w-4xl px-4 sm:px-12 md:px-16 lg:px-0"
            >
                <Slider validSections={validSections}>
                    <SliderHeader>
                        <SliderTitle />
                    </SliderHeader>

                    <SliderBody>
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={activeStep.id}
                                variants={variants}
                                custom={direction}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{ duration: 0.2 }}
                                className="absolute w-full"
                            >
                                {activeStep.component}
                            </motion.div>
                        </AnimatePresence>
                    </SliderBody>

                    <SliderFooter>
                        <SliderNavigator submitBtnText="Request Service" validSections={validSections} />
                    </SliderFooter>
                </Slider>
            </form>
        </FormProvider>
    );
}