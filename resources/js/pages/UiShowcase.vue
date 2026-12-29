<script setup lang="ts">
import { Head, Link, usePage } from '@inertiajs/vue3';
import {
    AlertCircle,
    ArrowLeft,
    MoreVertical,
    PackageOpen,
    Trash2,
} from '@lucide/vue';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { toast } from 'vue-sonner';
import 'vue-sonner/style.css';
import EatWhatLogo from '@/components/EatWhatLogo.vue';
import ThemeLocaleControls from '@/components/ThemeLocaleControls.vue';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/components/ui/empty';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Toaster } from '@/components/ui/sonner';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { home } from '@/wayfinder/routes';

const { t } = useI18n();
const page = usePage();

const sampleName = ref('');
const sampleEmail = ref('not-an-email');
const sampleNotes = ref('');
const sampleCategory = ref<string>('pantry');
const sampleOrganic = ref(true);
const sampleAlerts = ref(false);
const sampleDifficulty = ref<'easy' | 'medium' | 'hard'>('easy');
const sampleRadio = ref('metric');
const dialogOpen = ref(false);

const sampleRows = computed(() => [
    { unit: 'g', dimension: 'Mass', example: '250 g' },
    { unit: 'ml', dimension: 'Volume', example: '500 ml' },
    { unit: 'pcs', dimension: 'Count', example: '3 pcs' },
]);

function triggerToast(): void {
    toast.success(t('showcase.toastMessage'));
}
</script>

<template>
    <div class="min-h-screen bg-background text-foreground">
        <Head :title="t('showcase.title')" />

        <header
            class="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 bg-background/95 px-4 backdrop-blur-sm sm:px-6"
        >
            <div class="flex items-center gap-3">
                <Link
                    :href="home.url()"
                    class="inline-flex min-h-11 items-center gap-2 rounded-md"
                >
                    <EatWhatLogo size="sm" />
                </Link>
                <Badge variant="secondary">v{{ page.props.appVersion }}</Badge>
            </div>
            <ThemeLocaleControls />
        </header>

        <main
            id="main-content"
            class="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10"
        >
            <div class="flex flex-col items-start gap-3">
                <Button as-child variant="ghost" class="min-h-11 px-3">
                    <Link :href="home.url()">
                        <ArrowLeft
                            class="size-4 rtl:rotate-180"
                            aria-hidden="true"
                        />
                        <span>{{ t('showcase.backHome') }}</span>
                    </Link>
                </Button>
                <h1 class="text-3xl font-semibold tracking-tight">
                    {{ t('showcase.title') }}
                </h1>
                <p class="max-w-2xl text-muted-foreground">
                    {{ t('showcase.description') }}
                </p>
            </div>

            <!-- Buttons & Badges -->
            <Card class="border-0 bg-card shadow-xs">
                <CardHeader>
                    <CardTitle>{{ t('showcase.actionsTitle') }}</CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-4">
                    <div class="flex flex-wrap items-center gap-3">
                        <Button class="min-h-11 px-5">Primary</Button>
                        <Button variant="secondary" class="min-h-11 px-5">
                            Secondary
                        </Button>
                        <Button variant="outline" class="min-h-11 px-5">
                            Outline
                        </Button>
                        <Button variant="ghost" class="min-h-11 px-5">
                            Ghost
                        </Button>
                        <Button variant="destructive" class="min-h-11 px-5">
                            Destructive
                        </Button>
                        <Button disabled class="min-h-11 px-5">
                            <Spinner />
                            <span>{{ t('showcase.savingSample') }}</span>
                        </Button>
                    </div>

                    <Separator />

                    <div class="flex flex-wrap items-center gap-2">
                        <Badge>Default</Badge>
                        <Badge variant="secondary">Secondary</Badge>
                        <Badge variant="outline">Outline</Badge>
                        <Badge variant="destructive">Out of stock</Badge>
                        <Badge
                            class="bg-brand-orange-subtle text-brand-orange-text"
                        >
                            Accent
                        </Badge>
                    </div>
                </CardContent>
            </Card>

            <!-- Forms & Validation -->
            <Card class="border-0 bg-card shadow-xs">
                <CardHeader>
                    <CardTitle>{{ t('showcase.formsTitle') }}</CardTitle>
                </CardHeader>
                <CardContent class="grid gap-6 md:grid-cols-2">
                    <FieldGroup>
                        <Field>
                            <FieldLabel for="showcase-name">
                                {{ t('showcase.nameLabel') }}
                            </FieldLabel>
                            <Input
                                id="showcase-name"
                                v-model="sampleName"
                                :placeholder="t('showcase.namePlaceholder')"
                                class="min-h-11"
                            />
                        </Field>

                        <Field data-invalid>
                            <FieldLabel for="showcase-email">
                                {{ t('showcase.emailLabel') }}
                            </FieldLabel>
                            <Input
                                id="showcase-email"
                                v-model="sampleEmail"
                                type="email"
                                aria-invalid
                                class="min-h-11"
                            />
                            <FieldError>
                                {{ t('showcase.invalidEmailError') }}
                            </FieldError>
                        </Field>

                        <Field data-disabled>
                            <FieldLabel for="showcase-disabled">
                                {{ t('showcase.disabledLabel') }}
                            </FieldLabel>
                            <Input
                                id="showcase-disabled"
                                model-value="grams (g)"
                                disabled
                                class="min-h-11"
                            />
                        </Field>

                        <Field>
                            <FieldLabel for="showcase-notes">
                                {{ t('showcase.notesLabel') }}
                            </FieldLabel>
                            <Textarea
                                id="showcase-notes"
                                v-model="sampleNotes"
                                :placeholder="t('showcase.notesPlaceholder')"
                            />
                        </Field>
                    </FieldGroup>

                    <FieldGroup>
                        <Field>
                            <FieldLabel for="showcase-category">
                                {{ t('showcase.categoryLabel') }}
                            </FieldLabel>
                            <Select v-model="sampleCategory">
                                <SelectTrigger
                                    id="showcase-category"
                                    class="min-h-11"
                                >
                                    <SelectValue
                                        :placeholder="
                                            t('showcase.categoryPlaceholder')
                                        "
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="pantry">
                                            Dry goods
                                        </SelectItem>
                                        <SelectItem value="produce">
                                            Produce
                                        </SelectItem>
                                        <SelectItem value="spices">
                                            Spices
                                        </SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field>
                            <FieldLabel>
                                {{ t('showcase.difficultyLabel') }}
                            </FieldLabel>
                            <ToggleGroup
                                v-model="sampleDifficulty"
                                type="single"
                                variant="outline"
                                :spacing="2"
                            >
                                <ToggleGroupItem
                                    value="easy"
                                    class="min-h-11 px-4"
                                >
                                    Easy
                                </ToggleGroupItem>
                                <ToggleGroupItem
                                    value="medium"
                                    class="min-h-11 px-4"
                                >
                                    Medium
                                </ToggleGroupItem>
                                <ToggleGroupItem
                                    value="hard"
                                    class="min-h-11 px-4"
                                >
                                    Hard
                                </ToggleGroupItem>
                            </ToggleGroup>
                        </Field>

                        <FieldSet>
                            <FieldLegend variant="label">Options</FieldLegend>
                            <FieldDescription>
                                Grouped checkbox, switch, and radio controls.
                            </FieldDescription>
                            <FieldGroup class="gap-3">
                                <Field orientation="horizontal">
                                    <Checkbox
                                        id="showcase-organic"
                                        v-model="sampleOrganic"
                                    />
                                    <FieldLabel
                                        for="showcase-organic"
                                        class="font-normal"
                                    >
                                        {{ t('showcase.organicLabel') }}
                                    </FieldLabel>
                                </Field>
                                <Field orientation="horizontal">
                                    <Switch
                                        id="showcase-alerts"
                                        v-model="sampleAlerts"
                                    />
                                    <FieldLabel
                                        for="showcase-alerts"
                                        class="font-normal"
                                    >
                                        {{ t('showcase.notificationsLabel') }}
                                    </FieldLabel>
                                </Field>
                                <RadioGroup
                                    v-model="sampleRadio"
                                    class="flex flex-wrap gap-4"
                                >
                                    <div class="flex items-center gap-2">
                                        <RadioGroupItem
                                            id="r-metric"
                                            value="metric"
                                        />
                                        <FieldLabel
                                            for="r-metric"
                                            class="font-normal"
                                        >
                                            Metric
                                        </FieldLabel>
                                    </div>
                                    <div class="flex items-center gap-2">
                                        <RadioGroupItem id="r-us" value="us" />
                                        <FieldLabel
                                            for="r-us"
                                            class="font-normal"
                                        >
                                            US Customary
                                        </FieldLabel>
                                    </div>
                                </RadioGroup>
                            </FieldGroup>
                        </FieldSet>
                    </FieldGroup>
                </CardContent>
            </Card>

            <!-- Overlays & Feedback -->
            <Card class="border-0 bg-card shadow-xs">
                <CardHeader>
                    <CardTitle>{{ t('showcase.overlaysTitle') }}</CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-5">
                    <Alert>
                        <AlertCircle class="size-4" aria-hidden="true" />
                        <AlertTitle>Kitchen tip</AlertTitle>
                        <AlertDescription>
                            Alerts separate helpful notices from inline form
                            errors.
                        </AlertDescription>
                    </Alert>

                    <div class="flex flex-wrap items-center gap-3">
                        <Dialog v-model:open="dialogOpen">
                            <DialogTrigger as-child>
                                <Button variant="outline" class="min-h-11 px-5">
                                    {{ t('showcase.openDialog') }}
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>
                                        {{ t('showcase.dialogTitle') }}
                                    </DialogTitle>
                                    <DialogDescription>
                                        {{ t('showcase.dialogDescription') }}
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <Button @click="dialogOpen = false">
                                        {{ t('showcase.saveSample') }}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <AlertDialog>
                            <AlertDialogTrigger as-child>
                                <Button
                                    variant="destructive"
                                    class="min-h-11 px-5"
                                >
                                    <Trash2 aria-hidden="true" />
                                    <span>{{ t('showcase.openAlert') }}</span>
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        {{ t('showcase.alertTitle') }}
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        {{ t('showcase.alertDescription') }}
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>
                                        {{ t('settings.cancel') }}
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                        class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                        {{ t('showcase.confirmDelete') }}
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>

                        <Sheet>
                            <SheetTrigger as-child>
                                <Button
                                    variant="secondary"
                                    class="min-h-11 px-5"
                                >
                                    {{ t('showcase.openSheet') }}
                                </Button>
                            </SheetTrigger>
                            <SheetContent>
                                <SheetHeader>
                                    <SheetTitle>
                                        {{ t('showcase.sheetTitle') }}
                                    </SheetTitle>
                                    <SheetDescription>
                                        {{ t('showcase.sheetDescription') }}
                                    </SheetDescription>
                                </SheetHeader>
                            </SheetContent>
                        </Sheet>

                        <DropdownMenu>
                            <DropdownMenuTrigger as-child>
                                <Button
                                    variant="outline"
                                    class="min-h-11 gap-2 px-4"
                                >
                                    <MoreVertical aria-hidden="true" />
                                    <span>{{ t('showcase.openMenu') }}</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                <DropdownMenuGroup>
                                    <DropdownMenuItem
                                        >Duplicate</DropdownMenuItem
                                    >
                                    <DropdownMenuItem>Archive</DropdownMenuItem>
                                </DropdownMenuGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <Button class="min-h-11 px-5" @click="triggerToast">
                            {{ t('showcase.showToast') }}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <!-- Tabs, Skeletons, Table & Empty state -->
            <Card class="border-0 bg-card shadow-xs">
                <CardHeader>
                    <CardTitle>{{ t('showcase.tabsTitle') }}</CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-6">
                    <Tabs default-value="general">
                        <TabsList>
                            <TabsTrigger value="general">
                                {{ t('showcase.tabGeneral') }}
                            </TabsTrigger>
                            <TabsTrigger value="history">
                                {{ t('showcase.tabHistory') }}
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent
                            value="general"
                            class="flex flex-col gap-3 pt-4"
                        >
                            <Skeleton class="h-4 w-1/3" />
                            <Skeleton class="h-4 w-2/3" />
                        </TabsContent>
                        <TabsContent value="history" class="pt-4">
                            <Table>
                                <TableCaption>
                                    {{ t('showcase.tableCaption') }}
                                </TableCaption>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>
                                            {{ t('showcase.tableColUnit') }}
                                        </TableHead>
                                        <TableHead>
                                            {{
                                                t('showcase.tableColDimension')
                                            }}
                                        </TableHead>
                                        <TableHead>
                                            {{ t('showcase.tableColSample') }}
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow
                                        v-for="row in sampleRows"
                                        :key="row.unit"
                                    >
                                        <TableCell class="font-medium">
                                            {{ row.unit }}
                                        </TableCell>
                                        <TableCell>{{
                                            row.dimension
                                        }}</TableCell>
                                        <TableCell class="tabular">
                                            {{ row.example }}
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TabsContent>
                    </Tabs>

                    <Separator />

                    <Empty class="bg-muted/40">
                        <EmptyHeader>
                            <EmptyMedia variant="icon">
                                <PackageOpen aria-hidden="true" />
                            </EmptyMedia>
                            <EmptyTitle>{{
                                t('showcase.emptyTitle')
                            }}</EmptyTitle>
                            <EmptyDescription>
                                {{ t('showcase.emptyDescription') }}
                            </EmptyDescription>
                        </EmptyHeader>
                        <EmptyContent>
                            <Button class="min-h-11 px-5">
                                {{ t('showcase.emptyAction') }}
                            </Button>
                        </EmptyContent>
                    </Empty>
                </CardContent>
            </Card>
        </main>

        <Toaster position="bottom-right" />
    </div>
</template>
