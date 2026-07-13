# 🧩 Domain Model — Business Entities & Relationships

This document outlines the core business entities, fields, and relational boundaries in the Nezus e-commerce and CMS platform.

---

## 1. Product Catalog Domain

```mermaid
classDiagram
    class Category {
        +UUID id
        +String name
        +String slug
        +String description
        +String image_url
        +DateTime created_at
    }
    
    class Product {
        +UUID id
        +String name
        +String slug
        +String description
        +Decimal price
        +Decimal compare_at_price
        +UUID category_id
        +UUID collection_id
        +String image_url
        +String image_position
        +String lifestyle_image_url
        +Boolean in_stock
        +Integer stock_quantity
        +Integer low_stock_threshold
        +String sku
        +Boolean featured
        +String short_description
        +DateTime created_at
        +DateTime updated_at
    }

    Product --> Category : "belongs to category_id"
    Product --> Category : "belongs to collection_id"
```

* **Category**: Represents a classification division. Can serve as a physical taxonomy (`aretes`, `collares`) or a marketing collection (`edicion-limitada`).
* **Product**: Represents a physical inventory item.
  * `price` vs `compare_at_price`: Controls visual discount flags on the storefront.
  * `stock_quantity` vs `low_stock_threshold`: Triggers low-stock warnings when the inventory falls below threshold limits.
  * `image_position`: Passes alignment parameters to CSS `object-position` properties.

---

## 2. Order & Conversion Domain

```mermaid
classDiagram
    class Order {
        +UUID id
        +UUID user_id
        +String order_number
        +String status
        +Decimal subtotal
        +Decimal discount_amount
        +Decimal shipping_cost
        +Decimal total
        +String shipping_full_name
        +String shipping_phone
        +String shipping_address_line1
        +String shipping_city
        +String payment_method
        +String payment_status
        +String coupon_code
        +String notes
        +DateTime created_at
        +DateTime updated_at
    }
    
    class OrderItem {
        +UUID id
        +UUID order_id
        +UUID product_id
        +String product_name
        +String product_image
        +Integer quantity
        +Decimal unit_price
        +Decimal total_price
        +DateTime created_at
    }
    
    class OrderTracking {
        +UUID id
        +UUID order_id
        +String status
        +String title
        +String description
        +DateTime created_at
    }

    Order "1" --> "*" OrderItem : "contains"
    Order "1" --> "*" OrderTracking : "tracks changes"
```

* **Order**: Represents a purchase transaction. Captures shipping details and payment methods (e.g. Yape/Plin, Bank Transfer, Cash on Delivery).
* **OrderItem**: Captures snapshot pricing and details for purchased products, protecting records from future catalog price edits.
* **OrderTracking**: A log that records order status updates (e.g. pending, processing, shipped) to display progress to users.

---

## 3. Engagement & Promotion Domain

```mermaid
classDiagram
    class Review {
        +UUID id
        +UUID product_id
        +UUID user_id
        +Integer rating
        +String title
        +String comment
        +String[] images
        +Boolean verified_purchase
        +Integer helpful_count
        +String status
        +DateTime created_at
    }
    
    class ReviewVote {
        +UUID id
        +UUID review_id
        +UUID user_id
        +Boolean is_helpful
    }
    
    class Coupon {
        +UUID id
        +String code
        +String type
        +Decimal amount
        +Decimal min_purchase
        +Decimal max_discount
        +Integer usage_limit
        +Integer usage_count
        +Integer user_usage_limit
        +Boolean active
        +DateTime starts_at
        +DateTime expires_at
        +DateTime created_at
    }

    Review "1" --> "*" ReviewVote : "receives votes"
```

* **Review**: User-submitted reviews with star ratings (1 to 5) and status flags (`pending`, `approved`, `rejected`) managed by moderators.
* **ReviewVote**: Prevents duplicate voting by tracking helpfulness votes by user ID.
* **Coupon**: Defines promotional codes. Enforces validation rules (active status, minimum purchase thresholds, expiry dates, usage counters).

---

## 4. Experience Studio Domain

```mermaid
classDiagram
    class StudioConfig {
        +UUID id
        +String key
        +JSONB value
        +UUID published_by
        +DateTime published_at
    }
    
    class StudioDraft {
        +UUID id
        +String key
        +JSONB value
        +UUID created_by
        +DateTime updated_at
    }
    
    class StudioVersion {
        +UUID id
        +JSONB config_snapshot
        +String label
        +Boolean auto_saved
        +UUID created_by
        +DateTime created_at
    }

    class StudioScheduledPublish {
        +UUID id
        +JSONB config_snapshot
        +DateTime publish_at
        +String label
        +String status
        +UUID created_by
        +DateTime created_at
    }
```

* **StudioConfig**: Stores live layout and theme settings in key-value JSON blocks.
* **StudioDraft**: Saves workspace configurations per administrator, preventing edits from affecting live layouts.
* **StudioVersion**: Restores previous layouts by tracking full JSON snapshots.
* **StudioScheduledPublish**: Holds upcoming layout configurations to deploy automatically at scheduled dates.
