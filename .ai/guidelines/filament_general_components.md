# Filament Development Guidelines

## 1. Purpose

This document defines the development standards for Filament resources in the NTA project.

Resources may be registered directly under `Dashboard/Resources` or organized inside a Filament cluster under `Dashboard/Clusters`.

Both structures must follow the same conventions for shared fields, forms, tables, pages, translations, validation, authorization, and data handling.

### Core principles

- Reuse existing general components instead of duplicating configuration.
- Follow the established resource directory and namespace conventions.
- Keep form schemas, table configuration, page lifecycle hooks, and resource registration separate.
- Use Arabic and English translations consistently.
- Preserve existing project conventions unless a deliberate improvement is justified.
- Inspect related resources, models, policies, and existing implementations before changing behavior.

## 2. Project structure

### Standalone resources

```text
app/Filament/Dashboard/Resources/
└── StaticPages/
    ├── Pages/
    │   ├── CreateStaticPage.php
    │   ├── EditStaticPage.php
    │   └── ListStaticPages.php
    ├── RelationManagers/
    ├── Schemas/
    │   └── StaticPageForm.php
    ├── Tables/
    │   └── StaticPagesTable.php
    ├── Widgets/
    └── StaticPageResource.php
```

Use this structure for resources that are registered directly under the dashboard rather than inside a cluster.

### Clustered resources

```text
app/Filament/Dashboard/Clusters/
└── Location/
    └── Resources/
        └── Cities/
            ├── Pages/
            │   ├── CreateCity.php
            │   ├── EditCity.php
            │   └── ListCities.php
            ├── Schemas/
            │   └── CityForm.php
            ├── Tables/
            │   └── CitiesTable.php
            └── CityResource.php
```

Use this structure when a resource belongs to a logical Filament cluster, such as `LocationCluster`.

### Shared components

```text
app/Filament/GeneralFields/
├── GeneralCharacterCounterInput.php
├── GeneralCharacterCounterTextarea.php
├── GeneralCreatorSection.php
├── GeneralIsActive.php
├── GeneralRichEditor.php
└── TranslationSection.php
```

These components are shared across standalone and clustered resources. Never duplicate them inside individual resource directories merely because a resource belongs to a cluster.

## 3. Cluster and resource conventions

### 3.1 When to use a cluster

Use a cluster to group related resources into a meaningful navigation category.

Examples include:

- Location: countries, cities, and other geographical entities.
- Other domain groups: use the existing project clusters where applicable.

Do not create a new cluster solely to organize files. A cluster is also a Filament navigation and resource-registration concept.

### 3.2 Clustered resource namespaces

Every class must follow its actual directory and namespace.

For a city resource:

```php
namespace App\Filament\Dashboard\Clusters\Location\Resources\Cities;
```

For its form schema:

```php
namespace App\Filament\Dashboard\Clusters\Location\Resources\Cities\Schemas;
```

For its table:

```php
namespace App\Filament\Dashboard\Clusters\Location\Resources\Cities\Tables;
```

For its pages:

```php
namespace App\Filament\Dashboard\Clusters\Location\Resources\Cities\Pages;
```

Do not use standalone resource namespaces for clustered resources or vice versa.

### 3.3 Register the cluster

A clustered resource must declare its cluster class.

```php
use App\Filament\Dashboard\Clusters\Location\LocationCluster;

class CityResource extends Resource
{
    protected static ?string $model = City::class;

    protected static ?string $cluster = LocationCluster::class;
}
```

Follow the existing project's Filament version and property conventions.

A standalone resource should not be assigned to a cluster unless it is intentionally being moved into one.

### 3.4 Resource pages must reference the correct resource

Each page must point to its own resource class.

```php
class CreateCity extends CreateRecord
{
    protected static string $resource = CityResource::class;
}
```

Use the same convention for edit and list pages. Do not accidentally reference a similarly named resource in another directory.

### 3.5 Resource-to-cluster relationships

Before creating or moving a resource:

1. Check whether an appropriate cluster already exists.
2. Confirm that the resource belongs to that cluster conceptually.
3. Place the resource under the correct directory.
4. Update its namespace and all relevant imports.
5. Register the cluster on the resource.
6. Verify that its navigation, URLs, permissions, and pages still work.

Do not assume that moving a resource's PHP files alone is sufficient.

## 4. General components

Import shared components from `App\Filament\GeneralFields`.

```php
use App\Filament\GeneralFields\GeneralCharacterCounterInput;
use App\Filament\GeneralFields\GeneralCharacterCounterTextarea;
use App\Filament\GeneralFields\GeneralCreatorSection;
use App\Filament\GeneralFields\GeneralIsActive;
use App\Filament\GeneralFields\GeneralRichEditor;
use App\Filament\GeneralFields\TranslationSection;
```

These imports are the same for standalone and clustered resources.

### 4.1 GeneralCharacterCounterInput

Use for short text fields such as names, titles, and section headings.

```php
GeneralCharacterCounterInput::make('name')
    ->required();
```

Current defaults:

- Character-counter-enabled text input.
- Translated label and placeholder using `main.{field_name}`.
- Maximum length of 100 characters.

Pass the actual field name explicitly when it differs from `name`.

### 4.2 GeneralCharacterCounterTextarea

Use for multiline plain text.

```php
GeneralCharacterCounterTextarea::make('description')
    ->required();
```

Current defaults:

- Translated label and placeholder.
- Five rows.
- Maximum length of 1,000 characters.

Use a rich editor instead when formatted content is required.

### 4.3 GeneralIsActive

Use for the standard boolean active/inactive field.

```php
GeneralIsActive::make();
```

Current defaults:

- Field name: `is_active`.
- Translated label.
- Success and danger colors.
- Check and cross icons.
- Default value: `true`.

Use the shared toggle instead of duplicating its configuration. Confirm that its default matches the resource's business rules.

### 4.4 GeneralRichEditor

Use for formatted text and rich content.

```php
GeneralRichEditor::make('description')
    ->required();
```

Current defaults:

- Translated label and placeholder.
- Text-color toolbar support.
- Primary and secondary text colors.
- File attachments disabled.

Do not assume that disabling attachments makes rich-text HTML safe. Follow the application's content-sanitization and rendering rules.

### 4.5 TranslationSection

Use for multilingual fields.

```php
TranslationSection::make([
    GeneralCharacterCounterInput::make('name')
        ->required(),

    GeneralCharacterCounterTextarea::make('description'),
]);
```

The component wraps fields in `TranslatableTabs`.

Rules:

- Use it for translated content in both standalone and clustered resources.
- Use the actual field names, without manually adding locale suffixes unless the schema requires them.
- Verify that the model and plugin agree on the stored data structure.
- Test create, edit, and persistence for both Arabic and English.
- Handle legacy records separately when their format differs from the expected structure.

### 4.6 GeneralCreatorSection

Use for creator and timestamp metadata.

```php
GeneralCreatorSection::make();
```

It currently displays the creator's name, creation date, and update date, with a link to the user edit page when possible.

Rules:

- Reuse the shared section instead of rebuilding it in each resource.
- Ensure the model has the expected creator relationship and `creator_id`.
- Set trusted creator information on the server.
- Verify access to the linked user resource.
- Use it on edit/view operations as intended by the shared component.

Because this component currently links to the standalone `UserResource`, verify that this link remains valid and authorized when used by a clustered resource. Do not assume the linked resource must belong to the same cluster.

## 5. Choosing the right field

| Requirement | Preferred component |
|---|---|
| Short text | `GeneralCharacterCounterInput` |
| Multiline plain text | `GeneralCharacterCounterTextarea` |
| Formatted content | `GeneralRichEditor` |
| Translated content | `TranslationSection` |
| Active/inactive status | `GeneralIsActive` |
| Creator and timestamps | `GeneralCreatorSection` |
| Relationships and selections | Native Filament relationship fields or `Select` |
| Repeated items | `Repeater` |
| Multiple structured content types | `Builder` |
| File or image upload | Appropriate Filament upload component |

Use shared components when their existing behavior matches the requirement. A resource's location does not change the component-selection rules.

## 6. Form schemas

Place form configuration in a dedicated `Schemas` class.

Example for a standalone resource:

```php
namespace App\Filament\Dashboard\Resources\Examples\Schemas;
```

Example for a clustered resource:

```php
namespace App\Filament\Dashboard\Clusters\Location\Resources\Cities\Schemas;
```

Both should expose a configuration method following the established pattern:

```php
public static function configure(Schema $schema): Schema
{
    return $schema
        ->components([
            // Resource-specific form components.
        ]);
}
```

The resource delegates to its schema:

```php
public static function form(Schema $schema): Schema
{
    return CityForm::configure($schema);
}
```

Adjust the class name to match the resource.

### Form rules

1. Group related fields into meaningful sections.
2. Reuse general components.
3. Use translation keys for labels and headings.
4. Add validation appropriate to the actual data and business rules.
5. Use `columnSpanFull()` when a component should span the full available width.
6. Use `Repeater` for repeated items and `Builder` for different block types.
7. Keep complex business operations outside the schema configuration.
8. Remove unused imports and obsolete commented-out code.
9. Avoid copying fields from an unrelated resource simply because the layout looks similar.
10. All `Select::make()` if not a relation or searchable must have `->native(false)`
11. All Components should `->placeholder()` like the `->label()` only if the component have this method
12. On Big Forms use `Tabs` Component

### Filament partial rendering (Required)

- Always consider Filament's partial-rendering APIs when configuring reactive fields using `live()`.
- Prefer partial rendering over full-schema re-rendering whenever possible.
- Use `partiallyRenderAfterStateUpdated()` when only the current field needs to be re-rendered.
- Use `partiallyRenderComponentsAfterStateUpdated([...])` when specific dependent components need to be re-rendered.
- Use `skipRenderAfterStateUpdated()` when no server-side re-render is required.
- Choose the appropriate rendering strategy based on the field dependencies. Do not combine these methods blindly.
- Never default to a full form re-render when a targeted partial render is sufficient.
- Consult the documentation for the project's installed Filament version before using reactive or rendering APIs.

## 7. Resource classes

Keep resource classes focused on registration and resource-level configuration.

They should define the appropriate:

- Model.
- Navigation settings.
- Singular and plural labels.
- Form and table delegates.
- Search configuration.
- Relationship managers.
- Query customization.
- Resource page routes.
- Cluster registration, when applicable.

Example:

```php
public static function form(Schema $schema): Schema
{
    return CityForm::configure($schema);
}

public static function table(Table $table): Table
{
    return CitiesTable::configure($table);
}
```

Do not blindly copy model names, enum cases, relationship names, scopes, or route definitions from another resource.

## 8. Pages and record lifecycle

Keep create, edit, and list behavior in the appropriate page classes.

### Creating records

Use `mutateFormDataBeforeCreate()` for simple create-specific transformations.

```php
protected function mutateFormDataBeforeCreate(array $data): array
{
    $data['creator_id'] = auth()->id();

    return $data;
}
```

This pattern is appropriate for both `CreateCity` and `CreateStaticPage`, provided the relevant model uses `creator_id`.

### Editing records

Use `mutateFormDataBeforeSave()` for transformations required when saving existing records.

Use `mutateFormDataBeforeFill()` when the stored data must be normalized before populating the form.

Rules:

- Derive trusted audit fields on the server.
- Do not overwrite fields unnecessarily.
- Keep create-only behavior out of edit hooks unless required.
- Preserve compatibility with existing records.
- Keep resource-specific data transformations out of shared UI components.
- Move complex operations to appropriate services when reuse or testing warrants it.

## 9. Tables

Place table configuration in a dedicated `Tables` class.

Example namespaces:

```php
App\Filament\Dashboard\Resources\StaticPages\Tables
```

```php
App\Filament\Dashboard\Clusters\Location\Resources\Cities\Tables
```

Both follow the same table conventions.

```php
public static function configure(Table $table): Table
{
    return $table
        ->columns([
            // Resource-specific columns.
        ])
        ->filters([
            // Resource-specific filters.
        ])
        ->recordActions([
            // Record actions.
        ])
        ->toolbarActions([
            // Bulk actions.
        ]);
}
```

Rules:

- Use searchable columns when useful.
- Add sorting only when supported by the underlying query.
- Use boolean icon columns for standard boolean fields.
- Use `TernaryFilter` for boolean filtering.
- Use `TrashedFilter` when the model supports soft deletion and the resource exposes trashed records.
- Add record and bulk actions only when appropriate.
- Configure export actions and exporters where needed.
- Verify action permissions and record eligibility.
- Do not expose force deletion merely because another resource has it.

### Record eligibility and authorization

A resource can restrict bulk selection based on a record condition:

```php
->checkIfRecordIsSelectableUsing(
    fn (Model $record): bool => $record->type->isGeneral()
);
```

This is a resource-specific example from the static-pages implementation.

Hiding an action or preventing record selection is not sufficient authorization. Protect sensitive operations through the applicable policies, permissions, and server-side rules.

## 10. Relationship managers

Use a `RelationManager` when users need to manage related records within an owner's resource page.

Rules:

- Verify the relationship exists on the owner model.
- Use the actual relationship method name.
- Restrict visibility when the relationship only applies to certain owner records.
- Configure create, edit, delete, and bulk actions appropriately.
- Validate uploaded files, file types, sizes, disks, and media collections.
- Use the shared components where applicable.
- Keep relationship-specific behavior inside the relation manager.

A relationship manager does not need to be placed inside the owner's cluster to reuse the same general components.

## 11. Builder, repeater, and uploads

### Builder

Use `Builder` when a record can contain several types of structured content blocks.

- Give each block a stable, descriptive name.
- Define the schema for each block explicitly.
- Reuse translated fields where appropriate.
- Ensure frontend rendering supports each block type.
- Consider compatibility before changing stored block names or structure.

### Repeater

Use `Repeater` for multiple items with the same structure.

- Define item fields explicitly.
- Configure minimum and maximum items when needed.
- Use collapsed items for long forms.
- Enable reordering when display order matters.
- Validate nested data and verify persistence.

### File uploads

- Configure accepted file types and size limits.
- Specify the intended disk and directory.
- Use image-specific features only for image fields.
- Use Media Library collections when required by the model.
- Verify access controls, storage permissions, and cleanup behavior.
- Ensure backend validation agrees with the displayed helper text.

Do not treat a standard `FileUpload` and `SpatieMediaLibraryFileUpload` as interchangeable.

## 12. Translations and multilingual data

- Use translation keys for all user-facing text.
- Reuse the appropriate translation namespace.
- Add missing keys to the correct language files.
- Use `TranslationSection` for translated model content.
- Verify the stored structure, model casts, validation, and frontend rendering.
- Keep database identifiers stable across languages.
- Do not assume that a translated label makes the stored field multilingual.

Follow the project's established conventions for Arabic and English JSON-backed content.

## 13. Shared component maintenance

Before changing anything under `GeneralFields/`:

1. Inspect usages across standalone and clustered resources.
2. Determine whether the change should affect every resource.
3. Preserve the public `make()` API unless a deliberate migration is required.
4. Avoid putting cluster-specific business logic into shared fields.
5. Test create, edit, and persistence behavior.
6. Check translations, validation, and form-state hydration.
7. Update the guideline when shared behavior changes.

If a requirement is unique to one resource, configure the native component locally instead of unnecessarily expanding a shared abstraction.

## 14. Final review checklist

### Resource organization

- [ ] The resource belongs in the correct standalone directory or cluster.
- [ ] Namespaces and imports match the directory structure.
- [ ] Clustered resources register the correct cluster class.
- [ ] Pages reference the correct resource class.
- [ ] Navigation and routes work as expected.

### Forms and data

- [ ] General components have been reused where appropriate.
- [ ] Required fields and validation are correct.
- [ ] Arabic and English values save and restore correctly.
- [ ] Creator and audit fields are assigned safely.
- [ ] Builder and repeater data persist correctly.
- [ ] Uploads use the correct disk, path, collection, and restrictions.
- [ ] Existing records remain compatible with the form.

### Tables and operations

- [ ] Columns, filters, search, and sorting work.
- [ ] Record and bulk actions are appropriate.
- [ ] Delete, restore, and force-delete behavior is correct.
- [ ] Authorization is enforced on the server.
- [ ] Related resources and shared links remain accessible.
- [ ] Exporters and widgets work where applicable.

### Quality

- [ ] User-facing text uses translation keys.
- [ ] Unused imports and obsolete code are removed.
- [ ] No unnecessary abstractions or duplicated components were introduced.
- [ ] Relevant automated tests and manual create/edit checks pass.

## 15. Final rule

**Follow one consistent Filament standard across the entire project, regardless of whether a resource is standalone or clustered.**

The directory structure and cluster registration differ; the principles for shared components, form schemas, tables, page lifecycle, translations, validation, authorization, and maintainability remain the same.