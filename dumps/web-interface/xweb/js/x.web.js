var api;
var app;
var isApp = false;

jQuery(document).ready(function() {
	// remove contextmenu
	jQuery(document).on("contextmenu", "*", function(e){
	   //return false;
	});
		
	/*
	* init nxi api
	*/
	if (window.location.host == 'localhost') { //debug-mode
		api = new nxi('http://192.168.10.112', true);
	} else {
		api = new nxi('');
	}
	
	// init contentLayouts
	contentLayouts.init();
	//init sidebar
	sideBar.init();
	
	// init app
	app = new App();
	
	/*
	* pageChanged event
	*/
	api.pageChanged = function(pageObject) {
		LOG.log('####pageChanged###');
		LOG.log(pageObject);
		api.actPageObject = pageObject;
		//disable arrange mode
		contentLayouts.resetArrangeMode();
		//disable / enable arrange mode for current page
		if (pageObject.enableRearrange) {
			jQuery('body').addClass('arrange-mode-enabled');
		} else {
			jQuery('body').removeClass('arrange-mode-enabled');
		}
		//disable / enable logout
		if (pageObject.logoutEnabled) {
			jQuery('body').addClass('logout-enabled');
		} else {
			jQuery('body').removeClass('logout-enabled');
		}
		
		//scroll to top
		jQuery(contentLayouts.selector.content).scrollTop(0);
		// set page background-color
		jQuery(contentLayouts.selector.content).css('background-color', !pageObject.pRequired() && pageObject.bgColor ? pageObject.bgColor : 'inherit');
		// release places nodes;
		jQuery(contentLayouts.selector.nodes).find('.node').each(function(index, element){
			var node = api.getNode( jQuery(element).attr('id') );
			if (node) {
				node.release();
			}
			jQuery(element).remove();
		});
		jQuery(contentLayouts.selector.nodes).find('span.clear').remove();
		jQuery(contentLayouts.selector.webpage).empty();
		//page password
		if ( pageObject.pRequired() ) {
			jQuery(contentLayouts.selector.pagePassword).show();
		} else {
			jQuery(contentLayouts.selector.pagePassword).hide();
			
			switch (pageObject.pageType) {
			  case "webpage":
				jQuery(contentLayouts.selector.webpage).append( pageObject.initUI() );
				jQuery('body').addClass('node-webpage');
				jQuery(contentLayouts.selector.contentScroller).hide();
				jQuery(contentLayouts.selector.webpage).show();
			    break;
			  default:
				jQuery(contentLayouts.selector.webpage).hide();
				jQuery(contentLayouts.selector.contentScroller).show();
			    // add all objects from current page
				jQuery.each(pageObject.objects, function(uid, obj) {
					if (obj && obj.getUid()) {
						var nodeElement = obj.initUI();
						jQuery(contentLayouts.selector.nodes).append(nodeElement);
						if (nxi.isLayoutFloatMode()) {
							nodeElement.css({'left' : contentLayouts.raster.rasterizeX( obj.getLeft() )+ 'px' , 'top' : contentLayouts.raster.rasterizeY( obj.getTop() ) + 'px'});
						}
						var existingNode = api.getNode(obj.getUid());
						if (existingNode) {
							obj.updateNodeStatus(existingNode._nodeStatus);
						}
						obj.updateNodeVisuals();
					}	
				});
			    break;
			}
			jQuery(contentLayouts.selector.nodes).append( jQuery('<span>').addClass('clear') ).show();
		}
		
		var pageElementTemplate = jQuery('<div>').addClass('page').append( jQuery('<span>').addClass('icon-bg').append(jQuery('<span>').addClass('icon')) ).append( jQuery('<span>').addClass('title') );
		var pageClick = function(e) {
			if (!jQuery(this).hasClass('active')) {
				var page = api.getPage(jQuery(this).attr('path'));
				contentLayouts.backgroundDimension = null;
				page.loadPage();
			}
		}
		var setCurrentPageActive = function() {
			jQuery('#pages > .page.active').removeClass('active');
			jQuery('#pages > #' + api._getCurrentPage().uid).addClass('active');
		}
		
		var pageToDraw = false;
		if (pageObject.pages.length > 0) {
		 	pageToDraw = pageObject;
			var pageToDrawElement = jQuery('#pages > #' + pageToDraw.uid);
			if (pageToDrawElement && pageToDrawElement.length > 0 && pageToDrawElement.hasClass('page-active')) {
				pageToDraw = false;
			}
		} else {
			if (jQuery('#pages').attr('page-drawed') != pageObject.parentPage.uid ||  jQuery.trim(jQuery('#pages').html()) == '') {
				pageToDraw = pageObject.parentPage;
			} else {
				pageToDraw = false;
			}
		}
		
		if (pageToDraw) {
			//jQuery('#pages').fadeOut(1, function() {
				jQuery('#pages').html('').attr('page-drawed', pageToDraw.uid);
				
				if (pageToDraw.parentPage) {
					var pageElement = pageElementTemplate.clone();
					pageElement.find('.icon-bg .icon').css(pageToDraw.parentPage.getPageIconCss());
					pageElement.attr('id', pageToDraw.parentPage.uid);
					pageElement.addClass('page-back');
					pageElement.attr('path', pageToDraw.parentPage.getPagePath());
					pageElement.attr('subpages', pageToDraw.parentPage.pages.length);
					pageElement.find('.title').html(pageToDraw.parentPage.name);
					pageElement.appendTo( jQuery('#pages') );
					pageElement.click(pageClick);
				}
				
				var _className = pageToDraw.parentPage ? 'page-active' : 'page-home';
				
				var pageElement = pageElementTemplate.clone();
				pageElement.find('.icon-bg .icon').css(pageToDraw.getPageIconCss());
				pageElement.attr('id', pageToDraw.uid);
				pageElement.addClass(_className);
				pageElement.attr('path', pageToDraw.getPagePath());
				pageElement.attr('subpages', pageToDraw.pages.length);
				pageElement.find('.title').html(pageToDraw.name);
				pageElement.appendTo( jQuery('#pages') );
				pageElement.click(pageClick);

				jQuery.each(pageToDraw.pages, function(uid, page) {
					//LOG.error('####page###');
					//LOG.log(page);

					var pageElement = pageElementTemplate.clone();
					pageElement.find('.icon-bg .icon').css(page.getPageIconCss());
					pageElement.attr('id', page.uid);
					pageElement.attr('path', page.getPagePath());
					pageElement.attr('subpages', page.pages.length);
					pageElement.find('.title').html(page.name);
					pageElement.click(pageClick);
					var currentClass = '';
					jQuery.each( page.type.split('.'), function(index, param){
						if (currentClass != "") {
								currentClass = currentClass + "-";
						}
						currentClass = currentClass + param.replace(/:/g,'_');
						pageElement.addClass(currentClass);
					});
					jQuery('#pages').append(pageElement);
				});

				jQuery('#pages').append( jQuery('<span>').addClass('clear') );
				
				setCurrentPageActive();
				
				//jQuery('#pages').fadeIn(1);
				
			//});
			
		} else {
			//hide sidebar if object selected
			sideBar.setVisibility(false, true);
		}
		
		// set current page to active
		setCurrentPageActive();
		// set page visuals
		contentLayouts.setPageVisuals(pageObject);
		// trigger resize event to set content positions
		jQuery(window).resize();
		//sideBar.setVisibility(true, false);
		//sideBar.setVisibility(false, false);
		// ios 7.x menu bug workaround
		jQuery('#pages').width(jQuery('#pages').width());

	    setTimeout(function () {
			window.sidebarScroller.refresh();
			var content = document.getElementById("content");
			content.contentScroller.refresh();
	    }, 0);
	};
	
	/*
	* statusUpdate event
	*/
	api.statusChanged = function(objects) {
	}
	
	/*
	* layout changed event
	*/
	api.layoutChanged = function() { 
		api.resetCurrentPage();
	}
	
	/*
	* session expired
	*/
	api.sessionExpired = function() {
		if (isApp) {
			window.location.href = 'xweb://session-expired';
		} else {
			window.location.reload();
		}
	}
	
	// init localization
	var language = window.navigator.userLanguage || window.navigator.language;
	if (language && jQuery.trim(language) != "") {
		initLocalization(language);
	}
	
	
	//handle user login form
	jQuery('#login-submit')
	.mousedown(function(e){ jQuery(e.target).parent().addClass('active'); })
	.mouseup(function(e){ jQuery(e.target).parent().removeClass('active'); })
	.mouseleave(function(e){ jQuery(e.target).parent().removeClass('active'); })
	.click(function(){
		login();
	});
	
	// handle enter key
	jQuery('#username, #password').keypress(function (e) {
		if (e.which == 13) {
	    	login();
	  	}
	});
	
	//set default username from url param
	if (getQueryParam('user')) {
		jQuery('#username').val( getQueryParam('user') );
	}
	
	var login = function() {
		var username = jQuery('#username').val();
		var password = jQuery('#password').val();
		api.login(username, password, loginCallback);
		contentLayouts._initToolbarBackgroundImage();
	}
	
	var u = $.jStorage.get("username");
	if(u) {
		$('#username').val(u);
		$('#password').val("####");
	}
	
	contentLayouts.startTouchScroll();
});

function loginCallback(success) {
	LOG.log("--login result--");
	LOG.log(success);
	if (success) {
		initLocalization(api.getUserLanguage());
		api.initData(function(response) {
			LOG.warning("---initData---");
			LOG.warning(response);
			api.setPage(false); // set start page
			sideBar.setVisibility(false);
		});
//		jQuery('#login-form').submit(); // fake form submit
		jQuery('#login').hide();
		jQuery('#x-web').show();
	} else {
		jQuery('#login #message').html(t("invalid username or password!"));
		$( "#login" ).effect( "shake", { distance: 10 } );
	}
}


/*
 * init localization
 */
function initLocalization(language) {
	
	jsLocale.init(language);
	
	jQuery('#title-username').html( t('Username')  + ':' );
	jQuery('#title-password').html( t('Password')  + ':' );
	jQuery('#login-submit .button-inner').html( t('Login') );
	jQuery('#pw-default-text').val( t('Password') );
	
}


function getTouchScroll(content, direction) {
	if(content == null) return null;
	
	var vertical = !direction || direction == 1;
	var horizontal = direction == 1 || direction == 2;
	
	var speedMeter;
	var driver;
	
	var v_scrollStartPos = 0;
	var v_scrollMax = 0;
	var v_scrollPos = 0;
	var v_speed = 0;
	
	var h_scrollStartPos = 0;
	var h_scrollMax = 0;
	var h_scrollPos = 0;
	var h_speed = 0;
	
	var clearIntervals = function() {
		clearInterval(speedMeter);
		clearInterval(driver);
	}
	
	var touchStart = function(event) {
		clearIntervals();
		speedMeter = setInterval(function() {
			if(vertical) {
				v_speed = content.scrollTop - v_scrollPos;
				v_scrollPos = content.scrollTop;
			} else {
				speed = content.scrollLeft - scrollPos;
				scrollPos = content.scrollLeft;
			} 
		}, 16);
		if(vertical) {
			v_speed = 0;
			v_scrollMax = content.scrollHeight - content.clientHeight;
			v_scrollStartPos = content.scrollTop + event.touches[0].pageY;
		}
		if(horizontal) {
			h_speed = 0;
			h_scrollMax = content.scrollWidth - content.clientWidth;
			h_scrollStartPos = content.scrollLeft + event.touches[0].pageX;
		}
	};
	
	var touchMove = function(event) {
		window.scrollTop = 0;
		window.scrollLeft = 0;
		window.scrollTo(0,0);
		
		if(vertical) {
			v_scrollPos = v_scrollStartPos - event.touches[0].pageY;
			v_scrollPos = Math.min(Math.max(0, v_scrollPos), v_scrollMax);
			content.scrollTop = v_scrollPos;
		}
		if(horizontal) {
			h_scrollPos = h_scrollStartPos - event.touches[0].pageX;
			h_scrollPos = Math.min(Math.max(0, h_scrollPos), h_scrollMax);
			content.scrollLeft = h_scrollPos;
		}
		event.preventDefault();
	};
	
	var touchEnd = function(event) {
		clearIntervals();
		driver = setInterval(function() {
			if(!this.maxIterations) {
				if(vertical && horizontal) this.maxIterations = (Math.abs(v_speed) + Math.abs(h_speed))/2;
				else if(vertical) this.maxIterations = Math.abs(v_speed);
				else this.maxIterations = Math.abs(h_speed);
				this.maxIterations = Math.min(50, this.maxIterations);
			}
			if(!this.iterations) this.iterations = 1;
			else this.iterations += 1;
			if(vertical) {
				v_speed = Math.round(v_speed * 0.8);
				v_scrollPos += v_speed;
				if(v_scrollPos == 0 || v_scrollPos == v_scrollMax
				|| this.iterations > this.maxIterations
				|| Math.abs(v_speed) < 3) {
					this.iterations = 0;
					clearIntervals();
				}
				v_scrollPos = Math.min(Math.max(0, v_scrollPos), v_scrollMax);
				content.scrollTop = v_scrollPos;
			}
			if(horizontal) {
				h_speed = Math.round(h_speed * 0.8);
				h_scrollPos += h_speed;
				if(h_scrollPos == 0 || h_scrollPos == h_scrollMax
				|| this.iterations > this.maxIterations
				|| Math.abs(h_speed) < 3) {
					this.iterations = 0;
					clearIntervals();
				}
				h_scrollPos = Math.min(Math.max(0, h_scrollPos), h_scrollMax);
				content.scrollLeft = h_scrollPos;
			}
		}, 16);
	};

	return {
		start: function() {
			content.addEventListener("touchstart", touchStart);
			content.addEventListener("touchmove", touchMove);
			content.addEventListener("touchend", touchEnd);
		},
		stop: function() {
			content.removeEventListener("touchstart", touchStart);
			content.removeEventListener("touchmove", touchMove);
			content.removeEventListener("touchend", touchEnd);
		}
	};
}

/*
* content layout
*/
var contentLayouts = {
	backgroundDimension: null,
	backgroundSizeFactor: 1,
	touchScroll: false,
	startTouchScroll: function() {
		/*
		 * Test: iScroll
		 */
		var content = document.getElementById("content");
		if (!this.touchScroll) {
			document.body.addEventListener('touchmove', function(event) {
				  console.log(event.source);
				  //if (event.source == document.body)
				    event.preventDefault();
				}, false);
			
			content.style.overflow = "hidden";
			content.contentScroller = new IScroll('#content', {
				eventPassthrough: 'abcde',	// must not be empty and not false or true because strange behaviour and error in IScroll. If false, drag/drop will not work on some browsers. If true, touch-Scroll on some browsers will not work correct
				mouseWheel: true,
				scrollbars: true,
				interactiveScrollbars: true,
				scrollX: true,
				scrollY: true,
				freeScroll: true,
				disableMouse: false,
				disableWheel: false,		
				disableTouch: false,
				HWCompositing: true,
				// because of drag-drop of elements!!!
				useTransition: true,
				useTransform: true,
				bounce: true,
				bounceTime: 300,
				bounceEasing: 'circular',
				snap: false,
				zoom: false,
	//			scrollbarClass : 'scrollbar-sidebar',
	
				onScrollEnd: function () {
	//				jQuery(sideBar.selector.sidebar).find('#pages').css('pointer-events', 'auto');
				},
				onScrollMove : function () {
	//				jQuery(sideBar.selector.sidebar).find('#pages').css('pointer-events', 'none');
				}
			});
			this.touchScroll = true;
		} else {
			content.contentScroller.enable();
		}
		return;
		/*
		 * End Test iScroll
		 */
		if(!this.touchScroll) {
			var content = document.getElementById("content");
			if(!nxi.browser.isMobile()) {
				content.style.overflow = "auto";
			} else {
				content.style.overflow = "hidden";
				this.touchScroll = getTouchScroll(content, 1);
				this.touchScroll.start();
			}
		} else this.touchScroll.start();
	},	
	selector : {
		header : '#header',
		toolbar : '#toolbar',
		toolbarBackground :'#toolbar-background',
		toolbarContent : '#toolbar-content',
		toolbarTitle : '#toolbar #title',
		content : '#content',
		contentScroller : '#content #content-scroller',
		contentID : 'content',
		contentHeader : '#content #header',
		nodes : '#nodes',
		webpage: '#webpagecontainer',
		pagePassword : '#page-password',
		nodeElementClass : 'node',
		arrangeModeButton : '#toolbar #sidebar-edit-button, #edit-button',
		logoutButton : '#logout-button'
	},
	init : function() {
		
		var thisElement = this;
		
		window.__contentScroller = {
			enable: function() {
				thisElement.startTouchScroll();
			},
			disable: function() {
//				if(thisElement.touchScroll) thisElement.touchScroll.stop();
				
				var content = document.getElementById("content");
				content.contentScroller.disable();

			},
			refresh: function() {
				var content = document.getElementById("content");
				content.contentScroller.refresh();
			}
		};
		
		jQuery(window).resize(function(){
			thisElement._windowSizeChanged();
		});
		
		window.onbeforeunload = function(e) {
			
/*			  var dialogText = 'Dialog text here';
			  e.returnValue = dialogText;
			  return dialogText;*/
			};
			
		var placeholder = jQuery(this.selector.pagePassword).find('#pw-default-text');
		var pw = jQuery(this.selector.pagePassword).find('#pw');

		var resetPassword = function() {
			pw.val('');
			placeholder.focus();
			pw.blur();
		}
		
		placeholder.focus(function(e){
			placeholder.hide();
			pw.show();
			pw.focus();
		});
		pw.blur(function(e){
			var pwValue = pw.val();
			if ( jQuery.trim(pwValue) == "" ) {
				pw.hide();
				placeholder.show();
			} 
		});
		resetPassword();
		
		jQuery(this.selector.pagePassword).find('.page-password-button')
		.mousedown(function(e){ jQuery(this).addClass('active'); })
		.mouseup(function(e){ jQuery(this).removeClass('active'); })
		.mouseleave(function(e){ jQuery(this).removeClass('active'); })
		.click(function(){
			var pw = jQuery(thisElement.selector.pagePassword).find('#pw').val();
			if (api._getCurrentPage().checkP(pw)) {
				api.pageChanged(api._getCurrentPage());
				resetPassword();
			} else {
				$( "#content" ).effect( "shake", { distance: 10 } );
				resetPassword();
			}
		});
		
		var firstDragInitClass = '_draggable_first_init';
		jQuery(this.selector.arrangeModeButton).click(function(e) {
			sideBar.setVisibility(false, true);
			if (!thisElement.__arrangeModeEnabled) {
				thisElement.__arrangeModeEnabled = true;
				jQuery('body').addClass('arrange-mode');
				
				var elements = jQuery('.' + thisElement.selector.nodeElementClass);
				if ( elements.length > 0 && elements.eq(0).hasClass(firstDragInitClass) ) {
					elements.draggable( "enable" );
					//window.__contentScroller.disable();
					return;
				}
				elements.draggable({
				  	containment: "parent",
					scroll: true,
					grid: [ thisElement.raster.x, thisElement.raster.y ],
					distance : 5,
					cursor: 'move',
					start: function( event, ui ) {
						if (window.__contentScroller) {
							window.__contentScroller.disable();
						}
					},
					stop: function( event, ui ) { 
						if (window.__contentScroller) {
							window.__contentScroller.enable();
						}
						var node = api.getNodeByRefuid($(event.target).attr('refuid'));
						if (node) {
							if (thisElement.backgroundSizeFactor != 1) {
								var nx = (parseInt(ui.position.left) + parseInt(event.target.clientWidth) / 2) / thisElement.backgroundSizeFactor - parseInt(event.target.clientWidth) / 2;
								var ny = (parseInt(ui.position.top) + parseInt(event.target.clientHeight) / 2) / thisElement.backgroundSizeFactor - parseInt(event.target.clientHeight) / 2;
								node.setPosition(Math.round(nx), Math.round(ny));							
							} else {
								node.setPosition(Math.round(ui.position.left), Math.round(ui.position.top));
							}
						}
					}
				}).addClass(firstDragInitClass);

//				jQuery('.' + thisElement.selector.nodeElementClass).css('position', 'relative');
				
				var content = document.getElementById("content");
				//content.contentScroller.disable();

			} else {
				thisElement.__arrangeModeEnabled = false;
				jQuery('body').removeClass('arrange-mode');
				jQuery('.' + thisElement.selector.nodeElementClass).draggable( "disable" );

				//window.__contentScroller.enable();
			}
		});
		
		jQuery(this.selector.logoutButton).click(function(e) {
			var rootPage = api.getPage();
			if (rootPage.logoutEnabled) {
				api.logout(function(success) {
					LOG.log('logout...');
					if (isApp) {
						window.location.href = 'xweb://logout';
					} else {
						window.location.reload();
					}
				});
			}
		});
		
	},
	resetArrangeMode : function() {
		this.__dragEnabled = true;
		jQuery('body').removeClass('arrange-mode');
	},
	raster : {
		x : 6,
		y : 5,
		rasterizeX : function(value) {
			return this.__rasterize(value, 'x');
		},
		rasterizeY : function(value) {
			return this.__rasterize(value, 'y'); // + 50;
		},
		__rasterize : function(value, axis) {
			var rasterSize = axis == 'x' ? this.x : this.y;
			var raterized = Math.floor(value/rasterSize) * rasterSize;
			return raterized < 0 ? 0 : raterized;
		}
		
	},
	setPageVisuals: function(pageObject) {
		// reset dragEnabled property
		this.__arrangeModeEnabled = false;
		var thisObject = this;
		jQuery(this.selector.toolbarTitle).html(pageObject.name);
		
		var bgUrl = false;
		if ( !pageObject.pRequired() ) {
			bgUrl = pageObject.bgUrl;
		}
		
		var _css = {};
		if (nxi.isLayoutFloatMode()) {
			_css = { width : pageObject.pageSize.width + 'px', height : pageObject.pageSize.height + 'px' };
			this._setBackgroundImage(bgUrl);
			
			image = new Image();
			image.src = bgUrl;
			image.onload = function() {
			    thisObject.backgroundDimension = {
			        width: image.naturalWidth,
			        height: image.naturalHeight
			    };
//			    console.log("backgroundImage: " + thisObject.backgroundDimension.toSource()); // Actual image dimension
			    thisObject._rearrangeNodes();
			};
		} else {
			_css = { width : 'auto', height : 'auto' };
			this._setTitleImage(bgUrl);
		}
		jQuery(this.selector.contentScroller + ',' + this.selector.nodes).css(_css);
	},
	_windowSizeChanged : function() {
//		console.log("WindowSizeChanged: " + $( window ).width() + "/" + $(window).height());
		var width = Math.min(Math.max($(window).width() / 3, 110), 280);
		if ($(window).width() - width < 220) width = Math.max(69, $(window).width() - 220);
		sideBar.menuWidth = width;

		jQuery("#sidebar-bottom").css('width', width + "px");
		jQuery("#sidebar-top").css('width', width + "px");
		jQuery("#pages-container").css('width', width + "px");
		jQuery("#pages").css('width', width + "px");
		jQuery("#sidebar").css('width', width + "px");
		var visible = $('body').hasClass(sideBar.selector.sidebarOpenedClass);
		if (visible) {
			jQuery("#toolbar").css('margin-left', width + "px");
			jQuery("#content").css('margin-left', width + "px");
		}
		this._rearrangeNodes();

		this._recalculateSidebarWidth();

		/*var height, top = 0;
		
		if (nxi.isLayoutFloatMode()) {
			top = jQuery(this.selector.toolbar).outerHeight();
			height = api.getPage().pageSize.height - top;
		} else {
			height = jQuery(window).height() - jQuery(this.selector.contentHeader).outerHeight();
		}
		jQuery(this.selector.inlinePageObject).css({
			'margin-top':  top + 'px',
			'height':  height + 'px'
		});*/
		
	},
	_recalculateSidebarWidth: function() {
		var cPage = api.actPageObject;
		if ((cPage.pages.length == 0) && (cPage.parentPage)) {
			cPage = cPage.parentPage;
		}
		var count = cPage.pages.length + 1;
		if (cPage.parentPage) {
			count++;
		}
		var width = count * 70;
		console.log("recalculate: " + width + " - count: " + count);
		if (window.innerWidth <= 770) {
			jQuery('#content-scroller').css('width', width + 'px');
		} else {
			jQuery('#content-scroller').css('width', '');
		}
	},
	_rearrangeNodes: function() {
		/*+++++++++++++*/
		if (nxi.isLayoutFloatMode()) {
			var fixedWidth = 1024;
			var fixedHeight = 768;
			if (api.actPageObject.viewablearea) {
				var res = api.actPageObject.viewablearea.split(";");
				if (res.length == 2) {
					fixedWidth = res[0];
					fixedHeight = res[1];
				}
			} else if (this.backgroundDimension) {
				fixedWidth = this.backgroundDimension.width;
				fixedHeight = this.backgroundDimension.height;
			} else if (api.actPageObject.bgUrl) {
				// Background Image defined but not fully loaded -> do not use fixedWidth!
				fixedWidth = 99999;
				fixedHeight = 99999;
			}
			
			jQuery(contentLayouts.selector.nodes).find('.node').each(function(index, element){
				var node = api.getNodeByRefuid(jQuery(element).attr('refuid'));
				if (node) {
					if (node.page == api.actPageObject) {
						if (node.getLeft() > fixedWidth - 100)
							node._nodeObject.left = fixedWidth - 100;
						if (node.getTop() > fixedHeight - 100)
							node._nodeObject.top = fixedHeight - 100;
						if (node.getLeft() < 0)
							node._nodeObject.left = 0;
						if (node._nodeObject.top < 0)
							node._nodeObject.top = 0;
					}
				}
			});


			if (!api.actPageObject.viewablearea) {
				if (this.backgroundDimension) {
					var width = sideBar.menuWidth;
					if (!api.keepMenuOpen) {
						width = 69;
					}
					jQuery(this.selector.contentScroller + ',' + this.selector.nodes).css('width', $(window).width() - width + "px");
					jQuery(this.selector.contentScroller + ',' + this.selector.nodes).css('height', ($(window).height()-50) + "px");
					jQuery(this.selector.contentScroller + ',' + this.selector.nodes).css('background-size', "contain");
					
					var fx = ($(window).width() - width) / this.backgroundDimension.width;
					var fy = ($(window).height() - 50) / this.backgroundDimension.height;
					this.backgroundSizeFactor = Math.min(fx, fy);
					var factor = this.backgroundSizeFactor;
//					console.log("Faktor: " + this.backgroundSizeFactor);
					jQuery(contentLayouts.selector.nodes).find('.node').each(function(index, element){
//						var node = api.getNode( jQuery(element).attr('id') );
						var node = api.getNodeByRefuid(jQuery(element).attr('refuid'));
						if (node.page == api.actPageObject) {
							var nx = (parseInt(node.getLeft()) + parseInt(element.clientWidth) / 2) * factor - parseInt(element.clientWidth) / 2;
							var ny = (parseInt(node.getTop()) + parseInt(element.clientHeight) / 2) * factor - parseInt(element.clientHeight) / 2;
							element.style.left = Math.round(nx) + "px";
							element.style.top = Math.round(ny) + "px";
						}
					});
				}
			} else {
				jQuery(this.selector.contentScroller + ',' + this.selector.nodes).css('width', fixedWidth + "px");
				jQuery(this.selector.contentScroller + ',' + this.selector.nodes).css('height', fixedHeight + "px");
				jQuery(this.selector.contentScroller + ',' + this.selector.nodes).css('background-size', "contain");
				this.backgroundSizeFactor = 1;
			}
			var content = document.getElementById("content");
			content.contentScroller.refresh();
		}
		/*-------------*/		
	},
	_setBackgroundImage: function(backgroundImageURL) {
		jQuery(this.selector.contentScroller ).css(api._getCurrentPage().getPageBackgroundCss());
	},
	_setTitleImage: function(backgroundImageURL) {
		var coverImageCss = api._getCurrentPage().getPageCoverBackgroundCss();
		if (!coverImageCss || coverImageCss['background-image'] == 'none') {
			jQuery('body').removeClass('cover-image-enabled');
		} else {
			jQuery('body').addClass('cover-image-enabled');
		}
		jQuery(this.selector.toolbarBackground + ','  + this.selector.contentHeader ).css(coverImageCss);
		this._initToolbarBackgroundImage();
	},
	_initToolbarBackgroundImage : function(){
		if (jQuery(this.selector.contentHeader).offset().top + jQuery(this.selector.contentHeader).height() < jQuery(this.selector.toolbarContent).height()) {
			if ( jQuery(this.selector.toolbarBackground).is(':hidden') ) {
				jQuery(this.selector.toolbarBackground).show();
			}
		} else {
			if ( !jQuery(this.selector.toolbarBackground).is(':hidden') ) {
				jQuery(this.selector.toolbarBackground).hide();
			}
		}
	},
	__arrangeModeEnabled : false
}

/*
* sidebar menu
*/

var sideBar = {
	menuWidth: 280,
	selector : {
		sidebar : '#sidebar',
		sidebarContentID : 'pages-container',
		sidebarOpenedClass : 'sidebar-opened',
		sidebarOpenedOverlay : '#sidebar-opened-overlay',
		sidebarButton : '#sidebar-button',
		sidebarTop : '#sidebar-top',
	},
	init : function() {
		
		var thisElement = this;
		
		var sidebarButton = jQuery(this.selector.sidebarButton + ',' + this.selector.sidebarOpenedOverlay);
		sidebarButton.click(function(e){
			thisElement.toogleVisibility();
		});
		$(document).find('#logo').click(function() {
			thisElement.toogleVisibility();
		});

		var elem = document.getElementById(sideBar.selector.sidebarContentID);
		elem.style.overflow = "hidden";
		window.sidebarScroller = new IScroll('#' + sideBar.selector.sidebarContentID, {
			eventPassthrough: 'abcde',	// must not be empty and not false or true because strange behaviour and error in IScroll. If false, drag/drop will not work on some browsers. If true, touch-Scroll on some browsers will not work correct
			mouseWheel: true,
			scrollbars: true,
			interactiveScrollbars: true,
			scrollX: true,
			scrollY: true,
			disableMouse: false,
			disableWheel: false,			
			bounce: true,
			bounceTime: 300,
			bounceEasing: 'circular',
		});
		window.sidebarScroller.on('scrollStart', function () {
			jQuery(sideBar.selector.sidebar).find('#pages').css('pointer-events', 'none');
		});
		window.sidebarScroller.on('scrollEnd', function () {
			jQuery(sideBar.selector.sidebar).find('#pages').css('pointer-events', 'auto');
		});
		this.setVisibility(false);
		
	},
	toogleVisibility : function() {
		var visible = $('body').hasClass(this.selector.sidebarOpenedClass) ? false : true;
		this.setVisibility(visible, true);
	},
	setVisibility : function(visible, animated) {
		var toolbarSelector = contentLayouts.selector.content + ',' +  contentLayouts.selector.toolbar;
		var _css = '';
		var width = 0;
		var duration = animated ? 400 : 1;
		if (visible) {
			width = this.menuWidth;
			_css = { 'margin-left': width + 'px', 'margin-right': '0px' };
			jQuery('body').addClass(this.selector.sidebarOpenedClass);
		} else {
			width = 69;
			_css = { 'margin-left': width + 'px', 'margin-right': '0px' };
			jQuery('body').removeClass(this.selector.sidebarOpenedClass);
		}
		
		if (visible) {
			jQuery(sideBar.selector.sidebar).width(width);
			jQuery(sideBar.selector.sidebarTop).width(width);
		}

		if(api && api.keepMenuOpen) {
			width = this.menuWidth;
			_css = { 'margin-left': width + 'px', 'margin-right': '0px' };
			jQuery('body').addClass(this.selector.sidebarOpenedClass);
			$('#sidebar-opened-overlay').css('display', 'none');
			duration = 0;	
		}

		jQuery(toolbarSelector).animate(_css, duration, function() {
			if (!visible) {
				jQuery(sideBar.selector.sidebar).width(width);
				jQuery(sideBar.selector.sidebarTop).width(width);
			}
		});
	}
}

