<?php
/**
 * Plugin Name: Collapsible Pages Dashboard
 * Plugin URI:  https://github.com/vandoeselaar
 * Description: Verbergt child-pagina's in het Pages overzicht en geeft parent-pagina's een uitklap-knop. Maakt het dashboard overzichtelijker bij grote aantallen pagina's.
 * Version:     1.2.0
 * Author:      vandoeselaar
 * License:     GPL-2.0+
 * Text Domain: collapsible-pages-dashboard
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class Collapsible_Pages_Dashboard {

    public function __construct() {
        add_action( 'admin_enqueue_scripts', [ $this, 'enqueue_assets' ] );
        add_filter( 'views_edit-page',       [ $this, 'add_toggle_button' ] );
    }

    /**
     * Laad CSS en JS alleen op de pagina's-lijstpagina.
     */
    public function enqueue_assets( $hook ) {
        if ( 'edit.php' !== $hook || ( isset( $_GET['post_type'] ) ? $_GET['post_type'] : 'post' ) !== 'page' ) {
            return;
        }

        wp_enqueue_style(
            'cpd-style',
            plugin_dir_url( __FILE__ ) . 'assets/style.css',
            [],
            '1.2.0'
        );

        wp_enqueue_script(
            'cpd-script',
            plugin_dir_url( __FILE__ ) . 'assets/script.js',
            [ 'jquery' ],
            '1.2.0',
            true
        );

        wp_localize_script( 'cpd-script', 'CPD', [
            'expand'   => __( '▶ Toon child-pagina\'s', 'collapsible-pages-dashboard' ),
            'collapse' => __( '▼ Verberg child-pagina\'s', 'collapsible-pages-dashboard' ),
        ] );
    }

    /**
     * Voeg een "Alles uitklappen / Alles inklappen" knop toe boven de tabel.
     */
    public function add_toggle_button( $views ) {
        $views['cpd_toggle'] = '<a href="#" id="cpd-toggle-all" class="button">'
            . __( '▶ Alles uitklappen', 'collapsible-pages-dashboard' )
            . '</a>';
        return $views;
    }
}

new Collapsible_Pages_Dashboard();