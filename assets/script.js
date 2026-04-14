/* global $, CPD */
jQuery( function ( $ ) {
    'use strict';

    // ── 1. Bouw childMap op basis van .post_parent div (betrouwbaarder dan class) ──
    var childMap = {};   // { parentPostId: [ $tr, … ] }

    $( '#the-list tr[id^="post-"]' ).each( function () {
        var $row     = $( this );
        var postId   = getPostId( $row );
        if ( ! postId ) return;

        var parentId = parseInt( $row.find( '.post_parent' ).text(), 10 );
        if ( ! parentId ) return;   // 0 of NaN → geen child

        if ( ! childMap[ parentId ] ) childMap[ parentId ] = [];
        childMap[ parentId ].push( $row );
    } );

    // ── 2. Verberg alle child-rijen standaard & voeg toggle-knop toe ──────────
    $.each( childMap, function ( parentId ) {
        var $parentRow = $( '#post-' + parentId );
        if ( ! $parentRow.length ) return;

        // Verberg directe children
        childMap[ parentId ].forEach( function ( $child ) {
            $child.addClass( 'cpd-child-row' );
        } );

        // Voorkom dubbele knoppen
        if ( $parentRow.find( '.cpd-toggle-btn' ).length ) return;

        var count = countAllDescendants( parentId );

        var $btn = $( '<a>', {
            href           : '#',
            'class'        : 'cpd-toggle-btn',
            'data-id'      : parentId,
            'aria-expanded': 'false',
            title          : CPD.expand,
        } ).append(
            $( '<span class="cpd-arrow">' ).text( '▶' ),
            $( '<span class="cpd-count">' ).text( count )
        );

        $parentRow.find( 'strong a.row-title' ).before( $btn );
    } );

    // ── 3. Klik-handler per knop ──────────────────────────────────────────────
    $( '#the-list' ).on( 'click', '.cpd-toggle-btn', function ( e ) {
        e.preventDefault();
        var $btn   = $( this );
        var id     = parseInt( $btn.data( 'id' ), 10 );
        var isOpen = $btn.hasClass( 'cpd-open' );
        toggleChildren( id, ! isOpen );
        syncGlobalButton();
    } );

    // ── 4. Alles uitklappen / inklappen ──────────────────────────────────────
    $( '#cpd-toggle-all' ).on( 'click', function ( e ) {
        e.preventDefault();
        var $btn    = $( this );
        var allOpen = $btn.data( 'state' ) === 'open';

        $.each( childMap, function ( parentId ) {
            // Alleen top-level parents (niet zelf een child)
            if ( isChild( parseInt( parentId, 10 ) ) ) return;
            toggleChildren( parseInt( parentId, 10 ), ! allOpen );
        } );

        $btn.data( 'state', allOpen ? 'closed' : 'open' );
        $btn.text( allOpen ? '▶ Alles uitklappen' : '▼ Alles inklappen' );
    } );

    // ── Helpers ───────────────────────────────────────────────────────────────

    function toggleChildren( parentId, open ) {
        var children   = childMap[ parentId ] || [];
        var $parentRow = $( '#post-' + parentId );
        var $btn       = $parentRow.find( '.cpd-toggle-btn' );

        // Toon of verberg directe children
        children.forEach( function ( $child ) {
            $child.toggleClass( 'cpd-visible', open );
        } );

        // Knop bijwerken
        $btn.toggleClass( 'cpd-open', open )
            .attr( 'aria-expanded', open ? 'true' : 'false' )
            .attr( 'title', open ? CPD.collapse : CPD.expand )
            .find( '.cpd-arrow' ).text( open ? '▼' : '▶' );

        // Bij inklappen: sluit ook alle nakomelingen recursief
        if ( ! open ) {
            children.forEach( function ( $child ) {
                var childId = getPostId( $child );
                if ( childMap[ childId ] ) {
                    toggleChildren( childId, false );
                }
            } );
        }
    }

    /** Tel alle nakomelingen (niet alleen directe children) */
    function countAllDescendants( parentId ) {
        var direct = childMap[ parentId ] || [];
        var total  = direct.length;
        direct.forEach( function ( $child ) {
            var childId = getPostId( $child );
            if ( childMap[ childId ] ) {
                total += countAllDescendants( childId );
            }
        } );
        return total;
    }

    /** Is dit post-id zelf een child van iemand? */
    function isChild( postId ) {
        return Object.keys( childMap ).some( function ( pid ) {
            return childMap[ pid ].some( function ( $r ) {
                return getPostId( $r ) === postId;
            } );
        } );
    }

    function syncGlobalButton() {
        var topLevelIds = Object.keys( childMap ).filter( function ( id ) {
            return ! isChild( parseInt( id, 10 ) );
        } );

        var allOpen = topLevelIds.length > 0 && topLevelIds.every( function ( id ) {
            return childMap[ id ][ 0 ].hasClass( 'cpd-visible' );
        } );

        $( '#cpd-toggle-all' )
            .data( 'state', allOpen ? 'open' : 'closed' )
            .text( allOpen ? '▼ Alles inklappen' : '▶ Alles uitklappen' );
    }

    function getPostId( $row ) {
        var id  = ( $row.attr( 'id' ) || '' ).replace( 'post-', '' );
        var num = parseInt( id, 10 );
        return isNaN( num ) ? null : num;
    }
} );
