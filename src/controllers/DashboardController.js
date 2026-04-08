import { query } from '../config/database.js';
import { successResponse, errorResponse } from '../utils/response.js';

/**
 * Compute a human-readable month-over-month change string.
 * e.g. "+12%", "-5%", "0%"
 */
function computeChange(thisMonth, lastMonth) {
  const current = Number(thisMonth) || 0;
  const previous = Number(lastMonth) || 0;
  if (previous === 0) return current > 0 ? '+100%' : '0%';
  const pct = Math.round(((current - previous) / previous) * 100);
  return pct >= 0 ? `+${pct}%` : `${pct}%`;
}

export const dashboardController = {
  async getStats(req, res) {
    try {
      // ====== CURRENT TOTALS ======
      const [productRows] = await query(
        "SELECT COUNT(*) as count FROM products WHERE status NOT IN ('archived', 'draft')"
      );
      const [blogRows] = await query(
        "SELECT COUNT(*) as count FROM blog_posts WHERE status = 'published'"
      );
      const [categoryRows] = await query(
        "SELECT COUNT(*) as count FROM product_categories WHERE status = 'active'"
      );
      const [eventRows] = await query(
        "SELECT COUNT(*) as count FROM events WHERE status IN ('upcoming', 'ongoing')"
      );
      const [leadRows] = await query(
        "SELECT COUNT(*) as count FROM leads"
      );
      const [unreadRows] = await query(
        "SELECT COUNT(*) as count FROM contact_messages WHERE status = 'unread'"
      );
      const [faqRows] = await query(
        "SELECT COUNT(*) as count FROM faq_items WHERE status = 'active'"
      );

      const totalProducts = Number(productRows.count);
      const totalBlogs = Number(blogRows.count);
      const totalCategories = Number(categoryRows.count);
      const totalEvents = Number(eventRows.count);
      const totalLeads = Number(leadRows.count);
      const unreadMessages = Number(unreadRows.count);
      const totalFAQ = Number(faqRows.count);

      // ====== MONTH-OVER-MONTH ======
      const now = new Date();
      const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        .toISOString()
        .slice(0, 19)
        .replace('T', ' ');
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
        .toISOString()
        .slice(0, 19)
        .replace('T', ' ');
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)
        .toISOString()
        .slice(0, 19)
        .replace('T', ' ');

      const [pThisMonth] = await query(
        "SELECT COUNT(*) as count FROM products WHERE created_at >= ?",
        [startOfThisMonth]
      );
      const [pLastMonth] = await query(
        "SELECT COUNT(*) as count FROM products WHERE created_at >= ? AND created_at <= ?",
        [startOfLastMonth, endOfLastMonth]
      );

      const [bThisMonth] = await query(
        "SELECT COUNT(*) as count FROM blog_posts WHERE created_at >= ?",
        [startOfThisMonth]
      );
      const [bLastMonth] = await query(
        "SELECT COUNT(*) as count FROM blog_posts WHERE created_at >= ? AND created_at <= ?",
        [startOfLastMonth, endOfLastMonth]
      );

      const [eThisMonth] = await query(
        "SELECT COUNT(*) as count FROM events WHERE created_at >= ?",
        [startOfThisMonth]
      );
      const [eLastMonth] = await query(
        "SELECT COUNT(*) as count FROM events WHERE created_at >= ? AND created_at <= ?",
        [startOfLastMonth, endOfLastMonth]
      );

      const [lThisMonth] = await query(
        "SELECT COUNT(*) as count FROM leads WHERE created_at >= ?",
        [startOfThisMonth]
      );
      const [lLastMonth] = await query(
        "SELECT COUNT(*) as count FROM leads WHERE created_at >= ? AND created_at <= ?",
        [startOfLastMonth, endOfLastMonth]
      );

      // ====== RECENT ACTIVITY (cross-table UNION) ======
      const recentActivity = await query(`
        (SELECT 'product' AS type,
                'Product created' AS action,
                name AS item,
                created_at AS time
         FROM products
         WHERE status NOT IN ('archived')
         ORDER BY created_at DESC
         LIMIT 3)
        UNION ALL
        (SELECT 'blog' AS type,
                CASE WHEN status = 'published' THEN 'Blog published' ELSE 'Blog updated' END AS action,
                title AS item,
                updated_at AS time
         FROM blog_posts
         WHERE status != 'archived'
         ORDER BY updated_at DESC
         LIMIT 3)
        UNION ALL
        (SELECT 'event' AS type,
                'Event created' AS action,
                title AS item,
                created_at AS time
         FROM events
         ORDER BY created_at DESC
         LIMIT 2)
        UNION ALL
        (SELECT 'lead' AS type,
                'New lead received' AS action,
                CONCAT(first_name, ' — ', email) AS item,
                created_at AS time
         FROM leads
         ORDER BY created_at DESC
         LIMIT 2)
        UNION ALL
        (SELECT 'category' AS type,
                'Category created' AS action,
                name AS item,
                created_at AS time
         FROM product_categories
         ORDER BY created_at DESC
         LIMIT 2)
        ORDER BY time DESC
        LIMIT 8
      `);

      // ====== TOP PRODUCTS (most recent active products with category) ======
      const topProducts = await query(`
        SELECT
          p.id,
          p.name,
          p.slug,
          p.status,
          p.created_at,
          c.name AS category_name,
          (SELECT COUNT(*) FROM leads l WHERE l.message LIKE CONCAT('%', p.name, '%')) AS inquiry_count
        FROM products p
        LEFT JOIN product_categories c ON p.category_id = c.id
        WHERE p.status = 'active'
        ORDER BY p.created_at DESC
        LIMIT 5
      `);

      return successResponse(res, {
        stats: {
          totalProducts,
          totalBlogs,
          totalCategories,
          totalEvents,
          totalLeads,
          unreadMessages,
          totalFAQ,
          changes: {
            products: computeChange(pThisMonth.count, pLastMonth.count),
            blogs: computeChange(bThisMonth.count, bLastMonth.count),
            events: computeChange(eThisMonth.count, eLastMonth.count),
            leads: computeChange(lThisMonth.count, lLastMonth.count),
          },
        },
        recentActivity,
        topProducts,
      });
    } catch (error) {
      console.error('Get dashboard stats error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};
