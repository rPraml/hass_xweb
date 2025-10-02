extender = {};
extender["at.anext.gc.slider"] = function(obj) { return new Slider(obj); }
Slider = $.klass(Node, {
	initUI: function() {
		var nodeElement = this._super(arguments);
		var thisElement = this;		
		var container = jQuery('<div>').addClass('slider-container universal')
			.append( jQuery('<span>').addClass('background') )
			.append( jQuery('<span>').addClass('line') )
			.append( jQuery('<span>').addClass('left')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				thisElement.event_OFF();
			})
		) 
		.append( jQuery('<span>').addClass('right')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				thisElement.event_ON();
			})
		);
		jQuery('<div>').addClass('slider').appendTo(container)
		.slider(
			{ 
				orientation: "horizontal",
				range: "min",
				min : 0,
				max : 100,
				slide: function( event, ui ) {
					var value = ui.value;
					if (thisElement.dimLightScrollTimer) {
						clearTimeout(thisElement.dimLightScrollTimer);
						thisElement.dimLightScrollTimer = null;
					}
					thisElement.dimLightScrollTimer = setTimeout(function(){
						thisElement.event_VALUE(value);
					},20);
				},
				start: function( event, ui ) {
					thisElement.__slider_dragging = true;
					if (thisElement.__contentScroller) {
						thisElement.__contentScroller.disable();
					}
				},
				stop: function( event, ui ) {
					var value = ui.value;
					thisElement.volumeSliderTimer = setTimeout(function(){
						thisElement.__slider_dragging = false;
					},100);
					if (thisElement.__contentScroller) {
						thisElement.__contentScroller.enable();
					}
					thisElement.event_VALUE(value);
				}
			}
		); 
		container.appendTo(nodeElement.find('.content'));
		return nodeElement;
	},
	
	updateNodeVisuals: function() {
		this._super( arguments);
		var dimStatus = this.status_VALUE();
		dimStatus = dimStatus == null || isNaN(parseInt(dimStatus)) ? 0 : dimStatus;
		if (dimStatus != null) {
			var opacity = dimStatus /100;
			jQuery(this.getSelector()).find('.background').fadeTo(1, opacity );
			if (!this.__slider_dragging) {
				jQuery(this.getSelector()).find('.ui-slider').slider( "value", dimStatus );
			}
		}
		
		console.log(this.status_MANUAL());
		
		Node.yepNope('#'+ this.getUid(), [{
			test: this.status_MANUAL(),
			yep: 'status-MANUAL-ON',
			nope: 'status-MANUAL-OFF'
		}]);
	},
	
	event_ON: function() {
		this.fireEvent({eventName: 'on'});
	},
	event_OFF: function() {
		this.fireEvent({eventName: 'off'});
	},
	event_VALUE: function(value) {
		this.fireEvent({eventName: 'value', params: {value: value}});
	},
	status_VALUE: function(){	
		return this.getNodeStatusValue("value");
	},
	status_MANUAL: function(){
		return this.getNodeStatusValue('manual');
	}
});
extender["at.anext.gc.nodes.textdisplay"] = function(obj) { return new TextNode(obj); }
TextNode = $.klass(Node, {
	updateNodeStatus: function(statusObject) {
		this._nodeStatus = jQuery.extend(this._nodeStatus, {}, statusObject);
		if(statusObject["TEXT"])
			jQuery(this.getSelector()).find('.node-header').html(statusObject["TEXT"].value);
		if(statusObject["DOUBLEWIDTH"]) {
			if(statusObject["DOUBLEWIDTH"].value == "true")
				jQuery(this.getSelector()).addClass("doublewidth");
			else
				jQuery(this.getSelector()).removeClass("doublewidth");
		}
	}
});

